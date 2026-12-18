// 1997 long — WIDE locations (16:9-native, 2600×1500 layers) drawn in the Bruno 3.1 ART style
// (flat shapes, ink outlines, warm side light, glow). Layers: 0 far, 1 mid (floor + furniture), 2 foreground.
// Characters always come from core/actors + core/friends (never redrawn here).
export const LW = 2600, LH = 1500
const PI = Math.PI
export function locs(c: any, kind: string, layer: number, light = 0) {
  const ink = '#211424', shade = '#301b4660'
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'
  const grad = (x, y, u, v, ...cols) => { const g = c.createLinearGradient(x, y, u, v); cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f)); return g }
  const end = (f, w = 6, k = ink) => { if (f) { c.fillStyle = f; c.fill() } if (w) { c.lineWidth = w; c.strokeStyle = k; c.stroke() } }
  const r = (x, y, w, h, f, l = 6, d = 0, k = ink) => { c.beginPath(); if (d) c.roundRect(x, y, w, h, d); else c.rect(x, y, w, h); end(f, l, k) }
  const o = (x, y, a, b, f, w = 6, t = 0, k = ink) => { c.beginPath(); c.ellipse(x, y, a, b, t, 0, PI * 2); end(f, w, k) }
  const p = (f, w, ...a) => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); if (f) c.closePath(); end(f, w) }
  const line = (k, w, ...a) => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); end('', w, k) }
  const glow = (x, y, rr, col) => { const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, col); g.addColorStop(1, '#ffb05400'); c.fillStyle = g; c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr) }
  const txt = (s, x, y, n, f, k = ink, font = '900 ') => { c.font = font + n + 'px Montserrat, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = n * .16; c.strokeStyle = k; c.strokeText(s, x, y); c.fillStyle = f; c.fillText(s, x, y) }
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }

  if (kind === 'eveningroad') {
    if (layer === 0) {
      r(-20, -20, LW + 40, LH + 40, grad(0, 0, 0, 900, '#6a77d8', '#c68ad0', '#ffa57a', '#ffd38a'), 0)
      glow(1900, 760, 520, '#fff2b0cc'); o(1900, 760, 120, 120, '#fff4c2', 0)
      for (let i = 0; i < 7; i++) { const x = 180 + i * 380, y = 180 + 60 * Math.sin(i * 1.7); o(x, y, 150, 46, '#ffd6c0aa', 0); o(x + 70, y - 22, 90, 40, '#ffe6d6aa', 0) }
      // far town silhouette: gabled houses with warm windows
      for (let i = 0; i < 13; i++) {
        const x = -40 + i * 205, w = 190, h = 330 + 120 * ((i * 37) % 5) / 4, y = 1010 - h
        r(x, y, w, h, ['#7b4f86', '#8c5a7e', '#6e4a7c', '#93607c'][i % 4], 5)
        p(['#5a3466', '#6b3b5e'][i % 2], 5, x - 14, y, x + w / 2, y - 120, x + w + 14, y)
        for (let a = 0; a < 2; a++) for (let b = 0; b < Math.floor(h / 120); b++) { const lit = (i + a + b) % 3 !== 0; r(x + 32 + a * 90, y + 40 + b * 110, 46, 62, lit ? '#ffd27a' : '#4e3463', 4); if (lit) glow(x + 55 + a * 90, y + 71 + b * 110, 60, '#ffcf7a40') }
      }
      for (let i = 0; i < 16; i++) { const x = i * 170 + 40; o(x, 1000, 110, 80, i % 2 ? '#4f7a4e' : '#3f6b49', 5) }
    }
    if (layer === 1) {
      r(-20, 980, LW + 40, 120, grad(0, 980, 0, 1100, '#c99a8a', '#a8787a'), 6)           // far sidewalk
      for (let x = 0; x < LW; x += 120) line('#00000022', 3, x, 985, x - 30, 1095)
      r(-20, 1095, LW + 40, 300, grad(0, 1095, 0, 1395, '#5d5470', '#463f5a'), 6)          // road
      for (let x = 40; x < LW; x += 260) r(x, 1235, 150, 18, '#ffe9b0', 3, 6)
      r(-20, 1390, LW + 40, 130, grad(0, 1390, 0, 1520, '#d6a98e', '#b98875'), 6)          // near sidewalk
      for (let x = 0; x < LW; x += 140) line('#00000022', 3, x, 1395, x - 40, 1520)
      for (let i = 0; i < 6; i++) { const x = 160 + i * 470; r(x - 12, 640, 24, 360, '#2d3a4a', 6); r(x - 46, 600, 92, 52, '#2d3a4a', 6, 10); o(x, 656, 34, 22, '#fff0b0', 5); glow(x, 680, 240, '#ffd58a88') }
    }
    if (layer === 2) {
      for (const x of [-60, LW + 60]) { o(x, 1420, 360, 260, '#3e6d3f', 7); for (let j = 0; j < 9; j++) o(x + 260 * Math.cos(j) * .8, 1300 + 120 * Math.sin(j * 2), 40, 40, ['#ff5f7a', '#ffd34f', '#fff'][j % 3], 4) }
    }
  }

  if (kind === 'room97') {
    if (layer === 0) {
      r(-20, -20, LW + 40, LH + 40, grad(0, 0, 0, LH, '#ffe7b8', '#ffd28f'), 0)             // Raufaser wall
      for (let i = 0; i < 900; i++) o(rnd() * LW, rnd() * 1150, 3, 3, '#e8b97a55', 0)
      // window with daylight + curtains
      const wx = 1500, wy = 160, ww = 640, wh = 620
      r(wx - 30, wy - 30, ww + 60, wh + 60, '#c77a3d', 8, 10)
      r(wx, wy, ww, wh, grad(0, wy, 0, wy + wh, '#4fb7f5', '#a9e6ff', '#fff4c4'), 6)
      for (let j = 0; j < 4; j++) o(wx + 90 + j * 150, wy + 120 + 30 * Math.sin(j * 2), 80, 36, '#ffffff', 0)
      for (let i = 0; i < 4; i++) { const hx = wx + i * 170 - 20, hy = wy + 380 + (i % 2) * 50; r(hx, hy, 160, 300, i % 2 ? '#ffc78d' : '#fff1c7', 5); p('#c64f42', 5, hx - 12, hy, hx + 80, hy - 90, hx + 172, hy) }
      r(wx + ww / 2 - 9, wy, 18, wh, '#fff4d5', 4); r(wx, wy + wh * .45, ww, 18, '#fff4d5', 4)
      p('#fffef93a', 0, wx, wy + wh, wx + ww, wy, wx + ww + 500, wy + 900, wx + 300, 1400)   // sunbeam
      for (const s of [-1, 1]) { const cx = s < 0 ? wx - 90 : wx + ww + 10; p('#e2463f', 6, cx, wy - 70, cx + 120, wy - 70, cx + 100 + 30 * s, wy + wh + 120, cx - 20, wy + wh + 120); for (let k = 1; k < 4; k++) line('#a5262e', 4, cx + k * 28, wy - 60, cx + k * 28 + 8 * s, wy + wh + 110) }
      r(wx - 120, wy - 90, ww + 240, 26, '#7a4a2a', 5, 8)
      // posters (fictional)
      r(250, 170, 380, 520, grad(250, 170, 630, 690, '#2b1e5a', '#c33ad2', '#ff8a3d'), 7, 6)
      txt('MEGA', 440, 260, 80, '#ffe14d'); txt('STARS', 440, 345, 80, '#ffe14d'); txt('TOUR 97', 440, 640, 52, '#fff')
      for (let i = 0; i < 3; i++) { o(330 + i * 110, 480, 44, 54, '#ffd0a8', 5); r(290 + i * 110, 528, 80, 90, ['#3ad0ff', '#ff4f7a', '#ffe14d'][i], 5, 12) }
      r(720, 250, 300, 300, '#1e8a63', 7, 6); o(870, 400, 110, 110, '#ffcf3f', 6); txt('SKATE', 870, 400, 50, '#fff')
      r(1100, 200, 260, 360, '#ffefe0', 7, 6); txt('★', 1230, 330, 140, '#ff4f7a'); txt('KUSCHEL', 1230, 470, 38, '#2b1e5a')
      // shelf with cassettes + trophies
      r(220, 820, 760, 26, '#9b5a2e', 6, 6)
      for (let i = 0; i < 16; i++) r(240 + i * 30, 720, 24, 100, ['#ff4f7a', '#3ad0ff', '#ffe14d', '#fff', '#7cdd59'][i % 5], 4, 3)
      r(760, 700, 70, 120, '#ffcf3f', 5, 8); o(795, 690, 40, 30, '#ffcf3f', 5)
      r(870, 740, 80, 80, '#3a2b55', 5, 6); o(910, 780, 22, 22, '#9fdcff', 4)
      r(-20, 1150, LW + 40, 400, grad(0, 1150, 0, LH, '#c06b3c', '#e29a5c'), 6)          // floor boards
      for (let x = 0; x < LW; x += 160) line('#8f4a2a66', 4, x, 1150, x - 120, LH)
      o(1300, 1320, 640, 120, '#3fb1c8', 7); o(1300, 1320, 520, 90, '#ffe14d', 0); o(1300, 1320, 380, 60, '#ff4f7a', 0)  // round rug
    }
    if (layer === 1) {
      // desk: CRT TV, lava lamp, cassette tower (right), nightstand (left of bed)
      r(1880, 900, 560, 40, '#a8582c', 6, 8); r(1900, 940, 30, 280, '#7a3f22', 5); r(2390, 940, 30, 280, '#7a3f22', 5)
      r(1960, 650, 300, 250, '#d8d2c4', 7, 26); r(1995, 685, 230, 175, grad(0, 685, 0, 860, '#3b4c6b', '#1d2438'), 6, 30); p('#ffffff22', 0, 2010, 700, 2120, 700, 2010, 820)
      o(2230, 880, 10, 10, '#ff4f4f', 3)
      r(2300, 760, 60, 140, '#ff4fa3', 6, 26); o(2330, 800, 18, 22, '#ffe14d', 3); o(2328, 850, 14, 16, '#ffe14d', 3); glow(2330, 820, 120, '#ff6fc055')
      for (let i = 0; i < 7; i++) r(2480, 1210 - i * 70, 90, 64, ['#ff4f7a', '#3ad0ff', '#ffe14d', '#fff', '#7cdd59', '#c33ad2', '#ff8a3d'][i], 5, 4)
      r(2470, 1215, 110, 20, '#6b3b2a', 5, 4)
      // bed (headboard left, foot right) — mattress top at y=1060
      r(250, 760, 70, 460, '#9b4d2a', 7, 14)                                                 // headboard
      r(250, 1050, 1150, 170, '#b8602f', 7, 18)                                              // bed frame
      r(300, 990, 1060, 90, '#fff7ea', 6, 26)                                                // mattress
      r(1360, 930, 60, 290, '#9b4d2a', 7, 14)                                                // footboard
      r(90, 960, 150, 260, '#b8602f', 7, 10); r(80, 940, 170, 34, '#d77c43', 6, 8); o(165, 1080, 14, 14, '#ffcf3f', 4)  // nightstand
    }
    if (layer === 2) {
      for (const x of [-80, LW + 40]) { r(x - 40, 900, 120, 700, '#6b3b2a', 7, 10); o(x + 20, 860, 230, 200, '#4f9b49', 7); o(x - 60, 780, 140, 120, '#6dbb53', 6); o(x + 120, 790, 130, 110, '#3f8a43', 6) }
    }
  }
  c.restore()
}
