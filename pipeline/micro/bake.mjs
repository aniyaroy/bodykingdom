// Renders two views per tissue (the tissue, and a close-up of its cells) in img/micro/ from the 3D scenes in scenes.mjs.
//   node pipeline/micro/bake.mjs [size] [outDir] [scene ...]
// Needs Playwright with Chromium (WebGL 2) and Python with Pillow for WebP.
import { createRequire } from "node:module";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SCENES, CLOSE, ASPECT } from "./scenes.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const size = +(process.argv[2] || 1360), out = path.resolve(process.argv[3] || path.join(here, "../../img/micro"));
const want = process.argv.slice(4), names = want.length ? want : Object.keys(SCENES);
const src = f => readFileSync(path.join(here, f), "utf8");
const [common, main] = ["common.glsl", "main.glsl"].map(src);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.setDefaultTimeout(0);
for (const n of names) for (const close of [0, 1]) {
  const win = close ? [...SCENES[n].at, CLOSE] : [0, 0, 1];
  const s = SCENES[n], t0 = Date.now();
  const frag = [common, `#define ASPECT ${ASPECT.toFixed(3)}\n#define LIGHT ${s.light || "-.55,.75,.75"}\n#define STEP ${s.step || ".8"}\n#define FOG0 ${s.fog?.[0] ?? ".35"}\n#define FOG1 ${s.fog?.[1] ?? "1.6"}`,
    s.code, s.code.includes("float bump(") ? "" : "float bump(float id,vec3 p){return 0.;}", main].join("\n");
  const res = await page.evaluate(async ({ frag, size, win, wide }) => {
    const AA = 2, tile = 256, big = size * AA, c = document.createElement("canvas"); c.width = c.height = tile;
    const gl = c.getContext("webgl2", { preserveDrawingBuffer: true });
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram();
    try { gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, frag)); }
    catch (e) { return { err: String(e) }; }
    gl.linkProgram(p); gl.useProgram(p); gl.viewport(0, 0, tile, tile);
    const u = k => gl.getUniformLocation(p, k); gl.uniform1f(u("uSize"), big); gl.uniform3f(u("uWin"), ...win);
    const o = document.createElement("canvas"); o.width = wide; o.height = size; const x = o.getContext("2d"); x.imageSmoothingQuality = "high";
    for (let ty = 0; ty < big; ty += tile) for (let tx = 0; tx < wide * AA; tx += tile) {
      gl.uniform2f(u("uOff"), tx, big - tile - ty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
      x.drawImage(c, tx / AA, ty / AA, tile / AA, tile / AA); if (tx === 0) await new Promise(r => setTimeout(r));
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { png: o.toDataURL("image/png") };
  }, { frag, size, win, wide: Math.round(size * ASPECT) });
  if (res.err) { console.error(n, res.err); continue; }
  const png = path.join(out, n + (close ? "-cells" : "") + ".png"), webp = path.join(out, n + (close ? "-cells" : "") + ".webp");
  writeFileSync(png, Buffer.from(res.png.split(",")[1], "base64"));
  execFileSync("python3", ["-c", "import sys,os;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=82,method=6);os.remove(sys.argv[1])", png, webp]);
  console.log(n, close ? "cells" : "tissue", ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
await browser.close();
