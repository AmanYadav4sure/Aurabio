const STATIC_MANIFEST = new Set([
"/_next/static/-t7eyWfyl3TR_1HYUI7mF/_buildManifest.js",
"/_next/static/-t7eyWfyl3TR_1HYUI7mF/_clientMiddlewareManifest.js",
"/_next/static/-t7eyWfyl3TR_1HYUI7mF/_ssgManifest.js",
"/_next/static/chunks/0-0ihc9trqugo.js",
"/_next/static/chunks/0avchpg936un2.js",
"/_next/static/chunks/0cz1d0mv5g_q7.js",
"/_next/static/chunks/0e9nswm8wao2n.js",
"/_next/static/chunks/0ig0iaavx4-2a.js",
"/_next/static/chunks/0kq3g4-byehzt.js",
"/_next/static/chunks/0w072n1yyi4wm.js",
"/_next/static/chunks/0xr5amrc41vwq.js",
"/_next/static/chunks/0z4i1whkh_fhl.js",
"/_next/static/chunks/1bkayqb6ty8bt.js",
"/_next/static/chunks/1c5erzh7p8w8q.js",
"/_next/static/chunks/1powczqonac8q.js",
"/_next/static/chunks/1sz77w5tfw470.js",
"/_next/static/chunks/1z2r6m9rqq4_c.js",
"/_next/static/chunks/2_y76rynw2a1x.js",
"/_next/static/chunks/28ywa6xefua67.js",
"/_next/static/chunks/2d20n7t0azfv2.js",
"/_next/static/chunks/2h3gjqm9ifats.js",
"/_next/static/chunks/2i5u2s0pf2vfg.js",
"/_next/static/chunks/2o9t_x0fecaf0.js",
"/_next/static/chunks/2tny0l2ccnsqx.js",
"/_next/static/chunks/2wifs_g5f25n2.css",
"/_next/static/chunks/30sxph69ye_ps.js",
"/_next/static/chunks/37wvmk0aoo9zq.js",
"/_next/static/chunks/3kd-815wq59ls.js",
"/_next/static/chunks/3m7s1fyzfqzu7.js",
"/_next/static/chunks/3mcpo4nclihbg.js",
"/_next/static/chunks/3ru9oi3jbuw_8.css",
"/_next/static/chunks/3zruvx_ffrsp_.js",
"/_next/static/chunks/turbopack-27u243h3tbor7.js",
"/_next/static/media/07935285219a259d-s.1qq4vpdcun5oj.woff2",
"/_next/static/media/07a39a8a4660cc7c-s.p.0r6juujl39pe6.woff2",
"/_next/static/media/125b6750c58ce347-s.1icgra-w5i50b.woff2",
"/_next/static/media/237858b39a32779d-s.p.2cyn07wtgehh0.woff2",
"/_next/static/media/2a04751c893bf294-s.1rgnod-3esatf.woff2",
"/_next/static/media/2bb852295097cd96-s.2dbetqa9o8jxf.woff2",
"/_next/static/media/4f6667dd39116621-s.3p2_lha1f2xer.woff2",
"/_next/static/media/605ce01b664af129-s.p.0wgildi0cnwt9.woff2",
"/_next/static/media/6e342921ee4dcd9d-s.2tuy5pz7dlieh.woff2",
"/_next/static/media/92b6de9cb55945e2-s.2eksvhm1z0jwa.woff2",
"/_next/static/media/9eb5a876700c0028-s.1uyisp29ctx0d.woff2",
"/_next/static/media/b0c6b664fd57c2c6-s.31988l_ccedte.woff2",
"/_next/static/media/d902bc2bfdd0a4cb-s.p.1g73gv09-xcb6.woff2",
"/_next/static/media/edb5f85793adc1bb-s.1gepa_7fcx9fm.woff2",
"/_next/static/media/f58031ded4338640-s.390ncx5urfkfu.woff2",
"/_next/static/media/icon.41k63nk9ub-es.svg",
"/_next/static/media/77814b00d5ca94a4-s.21jp631_3pja2.woff2",
"/_next/static/media/2a04751c893bf294-s.1rgnod-3esatf.woff2"
]);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    let pathname;
    try { pathname = decodeURI(url.pathname); } catch { return new Response("Bad request", { status: 400 }); }

    if (request.method === "GET" || request.method === "HEAD") {
      const asset = await env.ASSETS.fetch(request);
      if (asset.status !== 404 || STATIC_MANIFEST.has(pathname)) {
        return asset;
      }
      try { await asset.body?.cancel(); } catch {}
    }

    if (pathname === "/" || pathname === "/index.html") {
      return new Response(
        "<!DOCTYPE html><html><head><meta charset='utf-8'><title>AuraBio</title><style>body{font-family:Arial,sans-serif;margin:0;padding:20px;color:#333;}h1{color:#1a1a1a;}p{line-height:1.6;}</style></head><body><h1>AuraBio</h1><p>Your presence, beautifully put together.</p><p>This is a static preview. Full GSAP/3D features available at the live address.</p></body></html>",
        { headers: { "content-type": "text/html; charset=utf-8" } }
      );
    }

    return new Response(null, { status: 404 });
  }
};
