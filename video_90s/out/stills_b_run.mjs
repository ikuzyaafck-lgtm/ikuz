// Render selected frames as stills (bundle once). Usage:
//   node scripts/stills.mjs <outDir> <scale> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path"; import fs from "node:fs";
const [outDir, scale, ...frames] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const HS = fs.readdirSync("/opt/pw-browsers/chromium_headless_shell-1243").map((d) => `/opt/pw-browsers/chromium_headless_shell-1243/${d}/chrome-headless-shell`).find((p) => fs.existsSync(p));
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const inputProps = process.env.NOSUBS ? { noSubs: true } : {};
const opts = { serveUrl, browserExecutable: HS, chromiumOptions: { gl: "angle" }, inputProps };
const composition = await selectComposition({ ...opts, id: process.env.COMP || "Short" });
for (const f of frames) {
  const out = path.join(outDir, `f${String(f).padStart(4, "0")}.png`);
  for (let k = 0; k < 3; k++) { try { await renderStill({ ...opts, composition, frame: Number(f), output: out, scale: Number(scale), timeoutInMilliseconds: 150000 }); break; } catch (e) { console.log("retry", f, String(e).slice(0, 120)); } }
  console.log(out);
}
