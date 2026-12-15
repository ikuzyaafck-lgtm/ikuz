const { chromium } = require("playwright"); const fs = require("fs");
(async () => { const [js, font, out] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage();
  const f64 = fs.readFileSync(font).toString("base64");
  await p.setContent(`<html><head><style>@font-face{font-family:M;src:url(data:font/ttf;base64,${f64});font-weight:100 900}</style></head><body style='margin:0'></body></html>`);
  await p.addScriptTag({ content: fs.readFileSync(js, "utf8") });
  await p.waitForFunction(() => window.done, null, { timeout: 60000 }); const d = await p.evaluate(() => window.done);
  fs.writeFileSync(out, Buffer.from(d.split(",")[1], "base64")); await b.close(); console.log(out); })();
