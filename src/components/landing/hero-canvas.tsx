"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, Vector2, Vector3, type ShaderMaterial } from "three";

type Pointer = RefObject<{ x: number; y: number }>;
type SceneVariant = "hero" | "cta";

const path = new CatmullRomCurve3([
  new Vector3(1.25, 0.58, -0.28),
  new Vector3(0.79, 0.36, -0.20),
  new Vector3(0.52, 0.89, -0.32),
  new Vector3(0.13, 0.91, -0.39),
  new Vector3(-0.32, 0.47, -0.34),
  new Vector3(-0.72, 0.15, -0.20),
  new Vector3(-0.83, -0.29, -0.07),
  new Vector3(-0.78, -0.62, 0.08),
  new Vector3(-0.42, -0.83, 0.24),
  new Vector3(0.14, -0.85, 0.36),
  new Vector3(0.70, -0.67, 0.44),
  new Vector3(1.23, -0.18, 0.48),
]);

const ctaPath = new CatmullRomCurve3([
  new Vector3(-1.3, -0.96, -0.32),
  new Vector3(-0.93, -0.95, -0.27),
  new Vector3(-0.49, -0.39, -0.19),
  new Vector3(-0.08, -0.44, -0.16),
  new Vector3(0.27, -0.74, -0.24),
  new Vector3(0.66, -0.35, -0.17),
  new Vector3(1.29, 0.07, -0.30),
]);

function ribbonGeometry(front: boolean, variant: SceneVariant) {
  const geometry = new BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const length = 80;
  const width = 12;
  const split = 0.64;

  for (let i = 0; i <= length; i++) {
    const u = i / length;
    const t = variant === "cta" ? u : front ? split + u * (1 - split) : u * split;
    const curve = variant === "cta" ? ctaPath : path;
    const center = curve.getPoint(t);
    const tangent = curve.getTangent(t);
    const twist = variant === "cta" ? 0.7 + Math.sin(t * 8 + 1.1) * 0.43 : 0.80 + Math.sin(t * 13 - 0.9) * 0.68;
    const crosswise = new Vector3(-tangent.y, tangent.x, 0).normalize();
    const span = variant === "cta" ? 0.30 + t * 0.22 : 0.21 + t * 0.23 + Math.sin(t * Math.PI) * 0.02;
    for (let j = 0; j <= width; j++) {
      const v = j / width;
      const cross = v - 0.5;
      const arch = (1 - 4 * cross * cross) * 0.067;
      positions.push(
        center.x + crosswise.x * cross * span * Math.cos(twist),
        center.y + crosswise.y * cross * span * Math.cos(twist),
        center.z + cross * span * Math.sin(twist) + arch,
      );
      uvs.push(t, v);
      if (i < length && j < width) {
        const a = i * (width + 1) + j;
        const b = a + width + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const vertexShader = `
  uniform float time;
  uniform vec2 pointer;
  varying vec3 surface;
  varying vec3 ribbonNormal;
  varying vec2 ribbonUv;

  void main() {
    ribbonUv = uv;
    vec3 point = position;
    point.y += sin(uv.x * 11.0 - time * 0.6) * 0.023;
    point.z += sin(uv.x * 14.0 + time * 0.52) * (uv.y - 0.5) * 0.10;
    point.xy += pointer * (0.017 + point.z * 0.025);
    surface = point;
    ribbonNormal = normal;
    gl_Position = vec4(point.xy, -point.z * 0.4, 1.0);
  }
`;

const fragmentShader = `
  varying vec3 surface;
  varying vec3 ribbonNormal;
  varying vec2 ribbonUv;

  // Analytic studio backdrop: a broad overhead softbox and two narrow reflectors.
  vec3 studio(vec3 ray) {
    float softbox = pow(max(dot(ray, normalize(vec3(-0.4, 0.85, 0.4))), 0.0), 5.0);
    float strip = exp(-pow((ray.y + ray.x * 0.32 - 0.36) * 9.0, 2.0));
    float floorBounce = pow(max(-ray.y, 0.0), 2.0);
    return vec3(0.49, 0.51, 0.70) + softbox * vec3(0.47, 0.43, 0.29)
      + strip * vec3(0.42, 0.44, 0.43) + floorBounce * vec3(0.31, 0.26, 0.25);
  }

  void main() {
    vec3 normal = normalize(ribbonNormal);
    vec3 view = normalize(vec3(-surface.xy * 0.16, 2.7));
    normal = faceforward(normal, -view, normal);
    float facing = max(dot(normal, view), 0.0);
    float fresnel = 0.042 + 0.958 * pow(1.0 - facing, 4.0);
    vec3 reflected = studio(reflect(-view, normal));
    // Vary the index by wavelength to give highlights a quiet chromatic fringe.
    vec3 red = studio(refract(-view, normal, 1.0 / 1.46));
    vec3 green = studio(refract(-view, normal, 1.0 / 1.51));
    vec3 blue = studio(refract(-view, normal, 1.0 / 1.57));
    vec3 transmitted = mix(vec3(red.r, green.g, blue.b), vec3(0.83, 0.82, 0.95), 0.31);
    float edgeDistance = min(ribbonUv.y, 1.0 - ribbonUv.y);
    float rim = exp(-edgeDistance * 41.0);
    float glint = pow(0.5 + 0.5 * sin(ribbonUv.x * 34.0 + normal.x * 6.0), 2.0);
    vec3 sheen = mix(vec3(0.64, 0.77, 1.0), vec3(1.0, 0.74, 0.90), glint);
    vec3 color = mix(transmitted, reflected, fresnel * 0.72);
    color = mix(color, sheen, rim * 0.46 + fresnel * glint * 0.19);
    float reflectionBand = exp(-pow((normal.y + normal.x * 0.52 - 0.35) * 6.5, 2.0));
    color += reflectionBand * mix(vec3(0.13, 0.16, 0.23), vec3(0.28, 0.18, 0.15), glint);
    color += rim * glint * 0.32;
    float alpha = min(0.93, 0.24 + fresnel * 0.56 + rim * 0.50 + reflectionBand * 0.22);
    gl_FragColor = vec4(color, alpha);
  }
`;

function Ribbon({ front, pointer, variant }: { front: boolean; pointer: Pointer; variant: SceneVariant }) {
  const material = useRef<ShaderMaterial>(null);
  const geometry = useMemo(() => ribbonGeometry(front, variant), [front, variant]);
  const uniforms = useMemo(() => ({ time: { value: 0 }, pointer: { value: new Vector2() } }), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    const shader = material.current;
    if (!shader) return;
    shader.uniforms.time.value += Math.min(delta, 0.04);
    const ease = 1 - Math.exp(-delta * 3);
    const position: Vector2 = shader.uniforms.pointer.value;
    position.x += (pointer.current.x - position.x) * ease;
    position.y += (-pointer.current.y - position.y) * ease;
  });

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthWrite={false} side={DoubleSide} forceSinglePass />
    </mesh>
  );
}

export default function HeroCanvas({ pointer, onReady, onFailure, variant = "hero" }: { pointer: Pointer; onReady: () => void; onFailure: () => void; variant?: SceneVariant }) {
  const layers = variant === "cta" ? [false] : [false, true];
  return layers.map((front) => (
    <div key={String(front)} className={variant === "cta" ? "home-cta__glass" : front ? "hero-art__glass hero-art__glass--front" : "hero-art__glass"} aria-hidden="true">
      <Canvas
        dpr={[1, 1.25]}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener("webglcontextlost", () => {
            if (canvas.isConnected) onFailure();
          }, { once: true });
          onReady();
        }}
        fallback={null}
      >
        <Ribbon front={front} pointer={pointer} variant={variant} />
      </Canvas>
    </div>
  ));
}
