// Renders two views per tissue (the tissue, and a close-up of its cells) in img/micro/ from the 3D scenes in scenes.mjs.
//   node pipeline/micro/bake.mjs [size] [outDir] [scene ...]
// Needs Playwright with Chromium (WebGL 2) and Python with Pillow for WebP.
import { createRequire } from "node:module";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SCENES, CLOSE, ASPECT } from "./scenes.mjs";
import { HEROES } from "./heroes.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const size = +(process.argv[2] || 1360), out = path.resolve(process.argv[3] || path.join(here, "../../img/micro"));
const want = process.argv.slice(4), names = want.length ? want : Object.keys(SCENES);
const src = f => readFileSync(path.join(here, f), "utf8");
const [common, organelles, main] = ["common.glsl", "organelles.glsl", "main.glsl"].map(src);
const ids = !!process.env.IDS; // write part numbers instead of colours, to find where labels go
const only = process.env.VIEW; // tissue or cells: bake just that picture
// In the close-up, one cell of the tissue is carved out and replaced by the same cell cut open.
const open = (code, h) => [organelles, h.code, h.code.includes("void extra(") ? "" : "void extra(inout vec2 r,vec3 q){}", h.code.includes("void outer(") ? "" : "void outer(inout vec2 r,vec3 q){}",
  code.replace("vec2 map(", "vec2 tmap(").replace("vec4 mat(", "vec4 tmat(").replace("float bump(", "float tbump("), code.includes("float bump(") ? "" : "float tbump(float id,vec3 p){return 0.;}",
  `const float HS=${h.S.toFixed(6)};const vec3 HC=vec3(${h.col.map(v => v.toFixed(3))});
vec2 map(vec3 p){vec2 r=tmap(p);vec3 q=fr(p);float d=shape(q);r.x=max(r.x,(${(h.grow || .03).toFixed(2)}-${h.wipe ? `(${h.wipe})` : "d"})*HS);vec2 c=vec2(9,0);hero(c,q);if(d<9.)outer(c,q);U(r,c.x*HS*.8,c.y+100.);return r;}
vec4 mat(float id,vec3 p){${h.xmat || ""}return id<99.?tmat(id,p):orgCol(id-100.,fr(p),HC);}
float bump(float id,vec3 p){return id<99.?tbump(id,p):0.;}`].join("\n");
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.setDefaultTimeout(0);
for (const n of names) for (const close of [0, 1]) {
  if (only && (only === "cells") !== !!close) continue;
  const h = close && HEROES[n], win = h ? [...h.at, h.close] : close ? [...SCENES[n].at, CLOSE] : [0, 0, 1];
  const s = SCENES[n], t0 = Date.now();
  const frag = [common, `#define ASPECT ${ASPECT.toFixed(3)}\n#define LIGHT ${s.light || "-.55,.75,.75"}\n#define STEP ${h?.step || s.step || ".8"}\n#define FOG0 ${s.fog?.[0] ?? ".35"}\n#define FOG1 ${s.fog?.[1] ?? "1.6"}`,
    `#define SOFT ${(h?.soft || 0).toFixed(2)}\n#define NEAR ${(h ? h.close * .8 : 1).toFixed(4)}\n#define INIT ${h ? "load();" : ""}${ids ? "\n#define IDS" : ""}`,
    h ? open(s.code, h) : s.code, h || s.code.includes("float bump(") ? "" : "float bump(float id,vec3 p){return 0.;}", main].join("\n");
  const pre = h && frag.slice(0, frag.lastIndexOf("void main()")) + "void main(){init();O=pack(int(gl_FragCoord.x));}";
  const res = await page.evaluate(async ({ frag, pre, size, win, wide, AA }) => {
    const tile = 256, big = size * AA, c = document.createElement("canvas"); c.width = c.height = tile;
    const gl = c.getContext("webgl2", { preserveDrawingBuffer: true });
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const prog = f => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); gl.useProgram(p); return p; };
    let p, cell;
    try {
      if (pre) { // place the organelles once, into an 80 x 1 float picture
        gl.getExtension("EXT_color_buffer_float"); prog(pre); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 80, 1);
        const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        gl.viewport(0, 0, 80, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); cell = new Float32Array(320); gl.readPixels(0, 0, 80, 1, gl.RGBA, gl.FLOAT, cell); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      p = prog(frag);
    } catch (e) { return { err: String(e) }; }
    gl.viewport(0, 0, tile, tile); if (cell) gl.uniform4fv(gl.getUniformLocation(p, "uI"), cell);
    const u = k => gl.getUniformLocation(p, k); gl.uniform1f(u("uSize"), big); gl.uniform3f(u("uWin"), ...win);
    const o = document.createElement("canvas"); o.width = wide; o.height = size; const x = o.getContext("2d"); x.imageSmoothingQuality = "high";
    for (let ty = 0; ty < big; ty += tile) for (let tx = 0; tx < wide * AA; tx += tile) {
      gl.uniform2f(u("uOff"), tx, big - tile - ty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
      x.drawImage(c, tx / AA, ty / AA, tile / AA, tile / AA); if (tx === 0) await new Promise(r => setTimeout(r));
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { png: o.toDataURL("image/png") };
  }, { frag, pre, AA: ids ? 1 : 2, size, win, wide: Math.round(size * ASPECT) });
  if (res.err) { console.error(n, res.err); continue; }
  const png = path.join(out, n + (close ? "-cells" : "") + ".png"), webp = path.join(out, n + (close ? "-cells" : "") + ".webp");
  writeFileSync(png, Buffer.from(res.png.split(",")[1], "base64"));
  if (ids) continue;
  execFileSync("python3", ["-c", "import sys,os;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=82,method=6);os.remove(sys.argv[1])", png, webp]);
  console.log(n, close ? "cells" : "tissue", ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
await browser.close();
