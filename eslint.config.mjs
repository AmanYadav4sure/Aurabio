import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".local/**",
    // Generated deployment output:
    ".open-next/**",
    ".open-next*/**",
    ".open-next-worker.js",
    "cache/**",
    "cloudflare/**",
    "deploy-assets/**",
    "freebuff-sites-build/**",
    "middleware/**",
    "server-functions/**",
    "freebuff.open-next.config.ts",
  ]),
]);

export default eslintConfig;
