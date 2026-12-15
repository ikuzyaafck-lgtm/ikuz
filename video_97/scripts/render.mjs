// Usage: node scripts/render.mjs <compositionId> <out.mp4> [concurrency=2]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path"; import fs from "node:fs";
const [id, out, conc = "2"] = process.argv.slice(2);
const HS = fs.readdirSync("/opt/pw-browsers/chromium_headless_shell-1243").map((d) => `/opt/pw-browsers/chromium_headless_shell-1243/${d}/chrome-headless-shell`).find((p) => fs.existsSync(p));
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const inputProps = { ...(process.env.NOSUBS ? { noSubs: true } : {}), ...(process.env.NIGHT ? { night: true } : {}), ...(process.env.MOOD ? { mood: process.env.MOOD } : {}), ...(process.env.ART === "0" ? {} : { art: true }), ...(process.env.CAM ? { cam: JSON.parse(process.env.CAM) } : {}) };
const opts = { serveUrl, browserExecutable: HS, chromiumOptions: { gl: "angle" }, inputProps };
const composition = await selectComposition({ ...opts, id });
const t0 = Date.now(); let last = 0;
await renderMedia({ ...opts, composition, codec: "h264", ...(process.env.RANGE ? { frameRange: process.env.RANGE.split("-").map(Number) } : {}), crf: 16, outputLocation: out, concurrency: Number(conc), imageFormat: "jpeg", jpegQuality: 95, timeoutInMilliseconds: 300000,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p > last) { last = p; console.log(`${p * 10}% ${((Date.now() - t0) / 1000).toFixed(0)}s`); } } });
console.log("done", out, ((Date.now() - t0) / 1000).toFixed(0) + "s");
