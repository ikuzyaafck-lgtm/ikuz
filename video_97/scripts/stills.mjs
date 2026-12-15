// Render selected frames as stills (bundle once). Usage:
//   node scripts/stills.mjs <outDir> <scale> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path"; import fs from "node:fs";
const [outDir, scale, ...frames] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const HS = fs.readdirSync("/opt/pw-browsers/chromium_headless_shell-1243").map((d) => `/opt/pw-browsers/chromium_headless_shell-1243/${d}/chrome-headless-shell`).find((p) => fs.existsSync(p));
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const inputProps = { ...(process.env.NOSUBS ? { noSubs: true } : {}), ...(process.env.NIGHT ? { night: true } : {}), ...(process.env.MOOD ? { mood: process.env.MOOD } : {}), ...(process.env.ART === "0" ? {} : { art: true }), ...(process.env.CAM ? { cam: JSON.parse(process.env.CAM) } : {}) };
const opts = { serveUrl, browserExecutable: HS, chromiumOptions: { gl: "angle" }, inputProps, timeoutInMilliseconds: 300000 };
const composition = await selectComposition({ ...opts, id: process.env.COMP || "Short" });
for (const f of frames) {
  const out = path.join(outDir, `f${String(f).padStart(4, "0")}.png`);
  await renderStill({ ...opts, composition, frame: Number(f), output: out, scale: Number(scale) });
  console.log(out);
}
