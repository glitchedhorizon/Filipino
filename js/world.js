// ===================== WORLD: tiles, maps, rendering, movement =====================
const TS = 32;                 // tile size (logical px)
const VIEW_W = 11, VIEW_H = 9; // tiles visible
const SOLID = new Set("#hTt~cbBPSXkIWLCFQ ".split(""));

// ---------- map builder ----------
function mkMap(id, w, h, fill, meta) {
  const g = []; for (let y = 0; y < h; y++) g.push(Array(w).fill(fill));
  const m = Object.assign({ id, w, h, g, warps: {}, npcs: [], objs: {}, enc: null, dig: false }, meta);
  m.set = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; return m; };
  m.rect = (x, y, rw, rh, c) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) m.set(x + i, y + j, c); return m; };
  m.frame = (x, y, rw, rh, c) => { for (let i = 0; i < rw; i++) { m.set(x + i, y, c); m.set(x + i, y + rh - 1, c); } for (let j = 0; j < rh; j++) { m.set(x, y + j, c); m.set(x + rw - 1, y + j, c); } return m; };
  m.hline = (x, y, len, c) => m.rect(x, y, len, 1, c);
  m.vline = (x, y, len, c) => m.rect(x, y, 1, len, c);
  // building: roof rows + wall row with windows and a door (warp digit)
  m.house = (x, y, bw, bh, doorDx, digit, wallC) => {
    m.rect(x, y, bw, bh - 1, "h");
    m.hline(x, y + bh - 1, bw, wallC || "#");
    for (let i = 1; i < bw - 1; i += 2) m.set(x + i, y + bh - 1, "W");
    if (digit != null) m.set(x + doorDx, y + bh - 1, String(digit));
    return m;
  };
  m.warp = (d, to, tx, ty, dir) => { m.warps[d] = { to, tx, ty, dir: dir || "down" }; return m; };
  m.npc = n => { m.npcs.push(n); return m; };
  m.obj = (x, y, fn, tile) => { m.objs[x + "," + y] = fn; if (tile) m.set(x, y, tile); return m; };
  return m;
}
const MAPS = {};
const tileAt = (m, x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h ? " " : m.g[y][x]);

// ---------- sprite cache for Diwa (SVG -> Image) ----------
const IMG = {};
function diwaImg(spId) {
  if (IMG[spId]) return IMG[spId];
  const img = new Image();
  const svg = creatureSVG(spId).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" ');
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  IMG[spId] = img; return img;
}
const TALA_IMG = (() => { const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><path d="M50 14 L59 38 L85 38 L64 54 L72 80 L50 64 L28 80 L36 54 L15 38 L41 38 Z" fill="#ffd84a" stroke="#c99a00" stroke-width="3"/><ellipse cx="44" cy="48" rx="4" ry="5" fill="#1a1a2e"/><ellipse cx="56" cy="48" rx="4" ry="5" fill="#1a1a2e"/><path d="M45 57 Q50 61 55 57" stroke="#1a1a2e" stroke-width="2.5" fill="none"/></svg>`); return i; })();

// ---------- tile renderer ----------
function hash(x, y) { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; }
function drawTile(c, ch, x, y, px, py, t, m) {
  const r = hash(x, y);
  const R = (col, a, b, w, h) => { c.fillStyle = col; c.fillRect(px + a, py + b, w, h); };
  const grass = () => { R("#5aa84a", 0, 0, TS, TS); if (r < 0.5) { R("#4c9640", 6 + r * 16, 8 + r * 10, 2, 4); R("#4c9640", 20 - r * 8, 20, 2, 4); } };
  const wood = () => { R("#b5804e", 0, 0, TS, TS); R("#a06f42", 0, 7, TS, 1); R("#a06f42", 0, 15, TS, 1); R("#a06f42", 0, 23, TS, 1); R("#a06f42", (x % 2) * 16 + 8, 0, 1, 7); };
  const dfloor = () => { R(m && m.grey ? "#2a2a33" : "#101a3a", 0, 0, TS, TS); c.strokeStyle = m && m.grey ? "#3b3b46" : "#1f3a7a"; c.lineWidth = 1; c.strokeRect(px + 0.5, py + 0.5, TS - 1, TS - 1); if (r < 0.12) R(m && m.grey ? "#555" : "#3cf2ff", 14, 14, 3, 3); };
  switch (ch) {
    case ".": R("#d9c79c", 0, 0, TS, TS); if (r < 0.3) R("#c8b68a", r * 28, 10 + r * 10, 3, 2); break;
    case ",": grass(); break;
    case "f": grass(); for (let i = 0; i < 3; i++) { const a = hash(x + i, y) * 24 + 4, b = hash(x, y + i) * 24 + 4; R(["#ff6a8a", "#ffd84a", "#fff"][i], a, b, 4, 4); } break;
    case "T": grass(); R("#6b4a2a", 13, 18, 6, 12); c.fillStyle = "#2f7a32"; c.beginPath(); c.arc(px + 16, py + 14, 13, 0, 7); c.fill(); c.fillStyle = "#3f9a3f"; c.beginPath(); c.arc(px + 12, py + 10, 6, 0, 7); c.fill(); break;
    case "~": R("#3b8de0", 0, 0, TS, TS); c.strokeStyle = "#8fd0ff"; c.beginPath(); const o = (t / 300 + x) % 6; c.moveTo(px + 4, py + 10 + o); c.lineTo(px + 12, py + 8 + o); c.moveTo(px + 18, py + 22 - o / 2); c.lineTo(px + 26, py + 20 - o / 2); c.stroke(); break;
    case "=": R("#4b4b55", 0, 0, TS, TS); if (y % 2 === 0) R("#e8e0a0", 12, 14, 8, 3); break;
    case "_": R("#bcbcc4", 0, 0, TS, TS); R("#a8a8b0", 0, 0, TS, 1); R("#a8a8b0", 0, 0, 1, TS); break; // sidewalk
    case "#": R("#e6d3b0", 0, 0, TS, TS); R("#cdb890", 0, 10, TS, 1); R("#cdb890", 0, 21, TS, 1); R("#9a7a50", 0, TS - 3, TS, 3); break;
    case "W": R("#e6d3b0", 0, 0, TS, TS); R("#9a7a50", 0, TS - 3, TS, 3); R("#7fc4ff", 7, 6, 18, 14); R("#5a4030", 15, 6, 2, 14); R("#5a4030", 7, 12, 18, 2); break;
    case "h": R(y % 2 ? "#b5483a" : "#c4553f", 0, 0, TS, TS); R("#8e3328", 0, TS - 2, TS, 2); break;
    case "I": R("#efe3c8", 0, 0, TS, TS); R("#d8c8a8", 0, TS - 4, TS, 4); break;
    case "w": wood(); break;
    case "r": wood(); R("#b8323f", 2, 2, TS - 4, TS - 4); R("#e0b040", 5, 5, TS - 10, 2); break;
    case "B": wood(); R("#f0f0ff", 2, 2, 28, 28); R("#5a7ad8", 2, 12, 28, 18); R("#fff", 6, 4, 20, 7); break;
    case "t": wood(); R("#7a5030", 2, 6, 28, 18); R("#8a6040", 2, 6, 28, 4); break;
    case "c": R("#d9c79c", 0, 0, TS, TS); R("#8a5a30", 0, 6, TS, 22); R("#a87040", 0, 6, TS, 5); break;
    case "b": wood(); R("#6a4020", 2, 0, 28, 30); for (let i = 0; i < 3; i++) { R("#7a4a28", 4, 3 + i * 9, 24, 7); R(["#c33", "#36c", "#3a3", "#cc3"][(x + i) % 4], 6, 4 + i * 9, 4, 6); R(["#36c", "#cc3", "#c33"][(x + i) % 3], 12, 4 + i * 9, 3, 6); } break;
    case "P": R(m && m.dig ? "#101a3a" : "#b5804e", 0, 0, TS, TS); R("#2a2a3a", 4, 4, 24, 18); R("#3cf2ff", 6, 6, 20, 14); R("#fff", 8 + (t / 120 % 14), 9, 3, 2); R("#555", 12, 22, 8, 6); break;
    case "S": grass(); R("#7a5030", 14, 16, 4, 14); R("#c8a060", 4, 4, 24, 14); R("#7a5030", 6, 8, 20, 2); R("#7a5030", 6, 12, 14, 2); break;
    case "Q": R("#b5804e", 0, 0, TS, TS); R("#6a4020", 2, 2, 28, 26); R("#e8d8b0", 4, 4, 24, 22); for (let i = 0; i < 3; i++) R(["#ff8a8a", "#8affb0", "#8ac4ff"][i], 6 + i * 8, 7 + (i % 2) * 6, 6, 6); break; // request board
    case "k": R("#d9c79c", 0, 0, TS, TS); R("#8a5a30", 0, 10, TS, 20); R(["#e0384a", "#2b5cff", "#f5c542"][x % 3], 0, 0, TS, 10); R("#fff", 0, 8, TS, 2); if (r < 0.6) { R("#ffb02e", 6, 14, 6, 6); R("#7bd86a", 18, 16, 6, 6); } break; // stall
    case "C": dfloor(); R("#7a3fd0", 6, 10, 20, 16); R("#b78cff", 6, 10, 20, 4); R("#ffd84a", 14, 16, 4, 5); break; // data chest
    case "o": dfloor(); R("#7a3fd0", 6, 10, 20, 16); R("#4a2a80", 8, 12, 16, 12); break; // opened chest
    case "d": dfloor(); break;
    case "g": R("#2a2a33", 0, 0, TS, TS); if (r < 0.2) R("#3a3a46", 4 + r * 20, 6, 6, 2); break;
    case "*": dfloor(); { const col = m && m.grey ? "#6a6a7a" : "#3cf2ff"; const sw = Math.sin(t / 400 + x + y) * 2; c.strokeStyle = col; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const bx = px + 5 + i * 7; c.beginPath(); c.moveTo(bx, py + 27); c.lineTo(bx + sw, py + 12 + (i % 2) * 5); c.stroke(); } } break;
    case "X": R("#2a1850", 0, 0, TS, TS); R("#4a2a90", 2, 2, TS - 4, TS - 4); R("#7a4ad0", 2, 2, TS - 4, 3); if (r < 0.3) R("#ff5cf0", 10, 14, 12, 2); break;
    case "L": R("#d9c79c", 0, 0, TS, TS); R("#888", 14, 4, 4, 26); R("#e8e8a0", 8, 2, 16, 6); break; // lamp post
    case "F": R("#9aa0a8", 0, 0, TS, TS); R("#3b8de0", 4, 4, 24, 24); R("#8fd0ff", 14 - Math.sin(t / 200) * 2, 8, 4, 14); break; // fountain
    case "j": R("#4b4b55", 0, 0, TS, TS); break;
    case " ": R("#000", 0, 0, TS, TS); break;
    default:
      if (/[0-9]/.test(ch)) {
        if (m && m.dig) { R("#101a3a", 0, 0, TS, TS); const a = t / 300; c.strokeStyle = "#ff5cf0"; c.lineWidth = 3; c.beginPath(); c.arc(px + 16, py + 16, 10 + Math.sin(a) * 2, a, a + 4.5); c.stroke(); c.strokeStyle = "#3cf2ff"; c.beginPath(); c.arc(px + 16, py + 16, 6, -a, -a + 4); c.stroke(); }
        else if (m && m.indoor) { wood(); R("#5a3a1a", 4, 20, 24, 12); R("#7a5a3a", 6, 24, 20, 2); }
        else { R("#e6d3b0", 0, 0, TS, TS); R("#7a4a22", 6, 4, 20, 28); R("#5a3412", 8, 6, 16, 26); R("#ffd84a", 20, 18, 3, 3); }
      } else R("#f0f", 0, 0, TS, TS);
  }
}

// ---------- people sprites ----------
const SKIN = ["#f1c9a5", "#d9a679", "#a8744a", "#7a4f2e"];
function drawPerson(c, px, py, look, dir, step) {
  const sk = look.skin, hr = look.hair, sh = look.shirt, pn = look.pants || "#2a3a6a";
  const R = (col, a, b, w, h) => { c.fillStyle = col; c.fillRect(px + a, py + b, w, h); };
  c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(px + 16, py + 29, 9, 3, 0, 0, 7); c.fill();
  const lg = step ? 2 : 0;
  R(pn, 11, 21, 4, 8 - lg); R(pn, 17, 21, 4, 6 + lg);
  R("#222", 11, 28 - lg, 4, 2); R("#222", 17, 26 + lg, 4, 2);
  if (look.skirt) R(look.skirt, 9, 19, 14, 5);
  R(sh, 9, 12, 14, 10);
  R(sk, 6, 13 + (step ? 1 : 0), 3, 7); R(sk, 23, 13 + (step ? 0 : 1), 3, 7);
  R(sk, 9, 2, 14, 11);
  // hair
  const long = look.style === "long", bun = look.style === "bun";
  R(hr, 8, 0, 16, 5);
  if (dir === "up") { R(hr, 8, 0, 16, 11); if (long) R(hr, 8, 11, 16, 6); }
  else {
    R(hr, 8, 2, 3, dir === "left" ? 9 : 5); R(hr, 21, 2, 3, dir === "right" ? 9 : 5);
    if (long) { R(hr, 7, 4, 3, 13); R(hr, 22, 4, 3, 13); }
    const ey = 7;
    if (dir === "down") { R("#1a1a2e", 12, ey, 2, 2); R("#1a1a2e", 18, ey, 2, 2); R("#c87a6a", 15, 10, 2, 1); }
    if (dir === "left") R("#1a1a2e", 11, ey, 2, 2);
    if (dir === "right") R("#1a1a2e", 19, ey, 2, 2);
  }
  if (bun) R(hr, 13, -3, 6, 4);
  if (look.glasses && dir !== "up") { c.strokeStyle = "#222"; c.lineWidth = 1; c.strokeRect(px + 11.5, py + 6.5, 4, 3); c.strokeRect(px + 16.5, py + 6.5, 4, 3); }
  if (look.cap) R(look.cap, 8, -1, 16, 4);
}

// ---------- world runtime ----------
const W = {
  map: null, px: 0, py: 0, dir: "down", moving: null, held: null, lock: 0, follower: null, steps: 0,
  canvas: null, ctx: null, last: 0, banner: null,
};
function curMap() { return MAPS[W.map]; }
function npcAt(m, x, y) { return m.npcs.find(n => (!n.cond || n.cond()) && n.x === x && n.y === y); }
function walkable(m, x, y) {
  const ch = tileAt(m, x, y);
  if (SOLID.has(ch)) return false;
  if (npcAt(m, x, y)) return false;
  if (m.block && m.block(x, y)) return false;
  return true;
}
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

function worldInit() {
  W.canvas = $("#cv"); W.ctx = W.canvas.getContext("2d");
  W.canvas.width = VIEW_W * TS; W.canvas.height = VIEW_H * TS;
  W.ctx.imageSmoothingEnabled = false;
  const keys = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  addEventListener("keydown", e => {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    if (keys[e.key]) { W.held = keys[e.key]; e.preventDefault(); }
    if (e.key === " " || e.key === "Enter" || e.key === "z") { e.preventDefault(); pressA(); }
    if ((e.key === "Escape" || e.key === "m") && S) { if (!uiOpen() && !W.lock && !DLG.open) G.menu(); }
  });
  addEventListener("keyup", e => { if (keys[e.key] === W.held) W.held = null; });
  document.querySelectorAll("[data-pad]").forEach(b => {
    const d = b.dataset.pad;
    const on = e => { e.preventDefault(); W.held = d; }, off = e => { e.preventDefault(); if (W.held === d) W.held = null; };
    b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
  });
  $("#btnA").addEventListener("pointerdown", e => { e.preventDefault(); pressA(); });
  $("#btnM").addEventListener("pointerdown", e => { e.preventDefault(); if (S && !W.lock && !DLG.open && !uiOpen()) G.menu(); });
  requestAnimationFrame(loop);
}
const uiOpen = () => $("#ui").classList.contains("on") || !!document.querySelector(".qwrap");
function pressA() {
  if (DLG.waiting) { DLG.advance(); return; }
  if (uiOpen()) return;
  if (W.lock || W.moving) return;
  const [dx, dy] = DIRS[W.dir], m = curMap(), tx = W.px + dx, ty = W.py + dy;
  const n = npcAt(m, tx, ty);
  if (n && n.talk) { n.dir = { up: "down", down: "up", left: "right", right: "left" }[W.dir]; return runEvent(n.talk, n); }
  const o = m.objs[tx + "," + ty];
  if (o) return runEvent(o);
}
async function runEvent(fn, arg) {
  W.lock++; W.held = null;
  try { await fn(arg); } catch (e) { console.error(e); }
  W.lock = Math.max(0, W.lock - 1);
  save();
}
function tryMove(d) {
  W.dir = d;
  const [dx, dy] = DIRS[d], m = curMap(), nx = W.px + dx, ny = W.py + dy;
  if (!walkable(m, nx, ny)) return;
  W.moving = { fx: W.px, fy: W.py, tx: nx, ty: ny, t0: performance.now() };
  if (W.follower) W.follower.trail = { fx: W.follower.x, fy: W.follower.y, tx: W.px, ty: W.py };
}
async function arrive() {
  const m = curMap(), ch = tileAt(m, W.px, W.py);
  W.steps++;
  if (m.trig) { const tr = m.trig[W.px + "," + W.py]; if (tr) { await runEvent(tr); return; } }
  if (/[0-9]/.test(ch) && m.warps[ch]) { const w = m.warps[ch]; if (w.cond && !w.cond()) { if (w.no) runEvent(w.no); return; } await warpTo(w.to, w.tx, w.ty, w.dir); return; }
  if (ch === "*" && m.enc && !m.grey && Math.random() < (m.enc.rate || 0.09)) {
    runEvent(async () => { await encounter(m); });
  }
}
async function warpTo(map, x, y, dir) {
  W.lock++;
  const f = $("#fade"); f.classList.add("on"); await wait(260);
  W.map = map; W.px = x; W.py = y; W.dir = dir || W.dir; W.moving = null;
  if (W.follower) { W.follower.x = x; W.follower.y = y; W.follower.trail = null; }
  S.pos = { map, x, y, dir: W.dir };
  const m = curMap();
  showBanner(m);
  await wait(120); f.classList.remove("on");
  W.lock--;
  save();
  if (m.onEnter) await runEvent(m.onEnter);
}
function showBanner(m) { W.banner = { txt: m.name, en: m.en, t: performance.now() }; }

function loop(t) {
  requestAnimationFrame(loop);
  const m = curMap(); if (!m || !S) return;
  // movement
  if (W.moving) {
    const k = (t - W.moving.t0) / 150;
    if (k >= 1) { W.px = W.moving.tx; W.py = W.moving.ty; W.moving = null; if (W.follower && W.follower.trail) { W.follower.x = W.follower.trail.tx; W.follower.y = W.follower.trail.ty; W.follower.trail = null; } arrive(); }
  }
  if (!W.moving && !W.lock && W.held && !DLG.open && !uiOpen()) tryMove(W.held);
  draw(t);
}
function draw(t) {
  const c = W.ctx, m = curMap();
  let ox = W.px, oy = W.py, step = 0;
  if (W.moving) { const k = Math.min(1, (t - W.moving.t0) / 150); ox = W.moving.fx + (W.moving.tx - W.moving.fx) * k; oy = W.moving.fy + (W.moving.ty - W.moving.fy) * k; step = k > 0.25 && k < 0.75 ? 1 : 0; }
  let cx = ox - (VIEW_W - 1) / 2, cy = oy - (VIEW_H - 1) / 2;
  cx = m.w <= VIEW_W ? (m.w - VIEW_W) / 2 : Math.max(0, Math.min(m.w - VIEW_W, cx));
  cy = m.h <= VIEW_H ? (m.h - VIEW_H) / 2 : Math.max(0, Math.min(m.h - VIEW_H, cy));
  c.fillStyle = m.dig ? "#05081a" : "#1a1a1a"; c.fillRect(0, 0, W.canvas.width, W.canvas.height);
  const x0 = Math.floor(cx), y0 = Math.floor(cy);
  for (let y = y0; y <= y0 + VIEW_H; y++) for (let x = x0; x <= x0 + VIEW_W; x++) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue;
    drawTile(c, m.g[y][x], x, y, Math.round((x - cx) * TS), Math.round((y - cy) * TS), t, m);
  }
  // entities sorted by y
  const ents = [];
  for (const n of m.npcs) if (!n.cond || n.cond()) ents.push({ y: n.y, f: () => drawNpc(c, n, (n.x - cx) * TS, (n.y - cy) * TS, t) });
  if (W.follower && m.dig) {
    let fx = W.follower.x, fy = W.follower.y;
    if (W.follower.trail && W.moving) { const k = Math.min(1, (t - W.moving.t0) / 150); fx = W.follower.trail.fx + (W.follower.trail.tx - W.follower.trail.fx) * k; fy = W.follower.trail.fy + (W.follower.trail.ty - W.follower.trail.fy) * k; }
    const sp = S.party[0] && S.mons[S.party[0]] ? S.mons[S.party[0]].sp : null;
    if (sp && !(fx === ox && fy === oy)) ents.push({ y: fy - 0.01, f: () => c.drawImage(diwaImg(sp), Math.round((fx - cx) * TS) - 2, Math.round((fy - cy) * TS) - 6 + Math.sin(t / 200) * 1.5, 36, 36) });
  }
  ents.push({ y: oy, f: () => drawPerson(c, Math.round((ox - cx) * TS), Math.round((oy - cy) * TS) - 4, S.look, W.dir, step) });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
  if (m.grey) { c.fillStyle = "rgba(40,40,50,.25)"; c.fillRect(0, 0, W.canvas.width, W.canvas.height); }
  if (m.night) { c.fillStyle = "rgba(10,20,60,.35)"; c.fillRect(0, 0, W.canvas.width, W.canvas.height); }
  // banner
  if (W.banner) {
    const a = (t - W.banner.t) / 1000;
    if (a < 2.6) {
      c.globalAlpha = Math.min(1, a * 3, (2.6 - a) * 2);
      const by = W.canvas.height - 58;
      c.fillStyle = "rgba(5,8,26,.85)"; c.fillRect(0, by, 250, 44);
      c.fillStyle = "#f5c542"; c.font = "bold 16px system-ui"; c.fillText(W.banner.txt, 12, by + 20);
      c.fillStyle = "#9aa3d6"; c.font = "12px system-ui"; c.fillText(W.banner.en || "", 12, by + 37);
      c.globalAlpha = 1;
    } else W.banner = null;
  }
}
function drawNpc(c, n, px, py, t) {
  px = Math.round(px); py = Math.round(py);
  if (n.diwa) { c.drawImage(diwaImg(n.diwa), px - 4, py - 8 + Math.sin(t / 250 + n.x) * 1.5, 40, 40); }
  else if (n.tala) { c.drawImage(TALA_IMG, px + 2, py - 4 + Math.sin(t / 200) * 2, 28, 28); }
  else if (n.cat) { c.fillStyle = "#e8a040"; c.fillRect(px + 8, py + 16, 16, 10); c.fillRect(px + 6, py + 10, 10, 9); c.fillStyle = "#e8a040"; c.fillRect(px + 6, py + 7, 3, 4); c.fillRect(px + 13, py + 7, 3, 4); c.fillStyle = "#222"; c.fillRect(px + 8, py + 13, 2, 2); c.fillRect(px + 12, py + 13, 2, 2); c.fillRect(px + 23, py + 12 + Math.sin(t / 200) * 2, 3, 8); }
  else if (!n.egg) drawPerson(c, px, py - 4, n.look, n.dir || "down", 0);
  if (n.egg) { c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(px + 16, py + 28, 9, 3, 0, 0, 7); c.fill(); c.fillStyle = n.egg[0]; c.beginPath(); c.ellipse(px + 16, py + 16 + Math.sin(t / 300 + n.x) * 1.5, 10, 13, 0, 0, 7); c.fill(); c.fillStyle = n.egg[1]; c.fillRect(px + 7, py + 15, 18, 3); }
  if (n.mute && n.mute()) { c.fillStyle = "#cfd3e6"; c.font = "bold 14px system-ui"; c.fillText("...", px + 8, py - 6); }
  if (n.mark && n.mark()) { c.fillStyle = "#f5c542"; c.font = "bold 18px system-ui"; c.fillText("!", px + 13, py - 8 + Math.sin(t / 150) * 2); }
}

// ---------- dialogue box ----------
const DLG = {
  open: false, waiting: false, resolve: null, showTr: false,
  advance() { if (this.resolve) { const r = this.resolve; this.resolve = null; this.waiting = false; r(); } },
};
function fill(t) {
  const g = S.gender === "babae";
  return t.replace(/\{P\}/g, S.name).replace(/\{KA\}/g, g ? "Ate" : "Kuya").replace(/\{KAEN\}/g, g ? "big sister" : "big brother")
    .replace(/\{APO\}/g, "apo").replace(/\{SIYA\}/g, "siya");
}
function say(who, f, e, opts) {
  opts = opts || {};
  return new Promise(res => {
    const box = $("#dlg");
    DLG.open = true;
    const col = SPEAKER_COLOR[who] || (who === S.name ? "#7fc4ff" : "#ffffff");
    let showTr = S.tr || opts.tr;
    const por = opts.diwa ? `<div class="dpor">${creatureSVG(opts.diwa)}</div>` : who === "Tala" ? `<div class="dpor">${taliSVG()}</div>` : who === "Ang Pipi" || who === "???" ? `<div class="dpor">${creatureSVG("pipi")}</div>` : "";
    const render = () => {
      box.innerHTML = `${por}<div class="dtext">${who ? `<div class="who" style="color:${col}">${esc(fill(who))}</div>` : ""}
        <div class="fil">${glossLine(fill(f))} ${speakBtn(fill(f))}</div>
        ${e ? `<div class="eng ${showTr ? "" : "hide"}">${esc(fill(e))}</div>` : ""}
        <div class="dlg-btns">${e ? `<button class="mini" id="trb">${showTr ? "Itago" : "Isalin · Translate"}</button>` : "<span></span>"}<span class="dim small">▶</span></div></div>`;
      const tb = box.querySelector("#trb"); if (tb) tb.onclick = ev => { ev.stopPropagation(); showTr = !showTr; render(); };
    };
    render();
    box.classList.add("on");
    box.onclick = () => DLG.advance();
    DLG.waiting = true;
    DLG.resolve = () => { box.classList.remove("on"); DLG.open = false; box.onclick = null; res(); };
  });
}
async function talk(lines, diwa) { for (const l of lines) await say(l[0], l[1], l[2], diwa ? { diwa } : null); }
// Choice: options = [[fil, en], ...] -> index
function choose(prompt, en, options) {
  return new Promise(res => {
    const box = $("#dlg"); DLG.open = true;
    box.innerHTML = `<div class="dtext"><div class="fil">${glossLine(fill(prompt))}</div>${en ? `<div class="eng">${esc(fill(en))}</div>` : ""}
      <div class="chs">${options.map((o, i) => `<button class="btn ch" data-i="${i}">${esc(fill(o[0]))}${o[1] ? `<small> · ${esc(fill(o[1]))}</small>` : ""}</button>`).join("")}</div></div>`;
    box.classList.add("on"); box.onclick = null;
    box.querySelectorAll(".ch").forEach(b => b.onclick = ev => { ev.stopPropagation(); box.classList.remove("on"); DLG.open = false; res(+b.dataset.i); });
  });
}
// Reply-in-Filipino choice: the player must pick the right Filipino reply. Records word mastery.
async function reply(prompt, en, correct, wrongs, wordF) {
  const opts = shuffle([correct].concat(wrongs));
  const i = await choose(prompt, en, opts.map(o => [o, ""]));
  const ok = opts[i] === correct;
  if (wordF) recordWord(wordF, ok);
  return ok;
}
