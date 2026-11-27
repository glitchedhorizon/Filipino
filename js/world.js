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
function hash(x, y) { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; }
const SKIN = ["#f1c9a5", "#d9a679", "#a8744a", "#7a4f2e"];

// ---------- world runtime (free movement in 3D) ----------
const W = { map: null, fx: 0, fy: 0, px: 0, py: 0, dir: "down", ang: 0, held: {}, joy: null, lock: 0, isMoving: false, last: 0 };
function curMap() { return MAPS[W.map]; }
function npcAt(m, x, y) { return m.npcs.find(n => (!n.cond || n.cond()) && n.x === x && n.y === y); }
function walkable(m, x, y) {
  const ch = tileAt(m, x, y);
  if (SOLID.has(ch)) return false;
  if (npcAt(m, x, y)) return false;
  return true;
}
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const uiOpen = () => $("#ui").classList.contains("on") || !!document.querySelector(".qwrap");
function canMove() { return S && !W.lock && !DLG.open && !uiOpen() && !B; }

function worldInit() {
  r3Init(); portraitInit();
  const keys = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  addEventListener("keydown", e => {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    if (keys[e.key]) { W.held[keys[e.key]] = true; e.preventDefault(); }
    if (e.key === " " || e.key === "Enter" || e.key === "e" || e.key === "z") { e.preventDefault(); pressA(); }
    if ((e.key === "Escape" || e.key === "m") && S && canMove()) G.menu();
  });
  addEventListener("keyup", e => { if (keys[e.key]) W.held[keys[e.key]] = false; });
  // virtual joystick
  const jz = $("#joy"), knob = $("#knob");
  let jid = null, cx = 0, cy = 0;
  jz.addEventListener("pointerdown", e => { e.preventDefault(); jid = e.pointerId; jz.setPointerCapture(jid); const r = jz.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; move(e); });
  const move = e => { if (e.pointerId !== jid) return; let dx = e.clientX - cx, dy = e.clientY - cy; const L = Math.hypot(dx, dy), max = 46; if (L > max) { dx = dx / L * max; dy = dy / L * max; } knob.style.transform = `translate(${dx}px,${dy}px)`; W.joy = L > 8 ? [dx / max, dy / max] : null; };
  jz.addEventListener("pointermove", move);
  const end = e => { if (e.pointerId !== jid) return; jid = null; W.joy = null; knob.style.transform = ""; };
  jz.addEventListener("pointerup", end); jz.addEventListener("pointercancel", end);
  $("#btnA").addEventListener("pointerdown", e => { e.preventDefault(); pressA(); });
  $("#btnM").addEventListener("pointerdown", e => { e.preventDefault(); if (canMove()) G.menu(); });
  requestAnimationFrame(loop);
}
function pressA() {
  if (DLG.waiting) { DLG.advance(); return; }
  if (!canMove()) return;
  const m = curMap(), fx = Math.sin(W.ang), fz = Math.cos(W.ang);
  // nearest NPC in front
  let best = null, bd = 1.6;
  for (const n of m.npcs) { if (n.cond && !n.cond()) continue; if (!n.talk) continue; const dx = n.x - W.fx, dz = n.y - W.fy, d = Math.hypot(dx, dz); if (d < bd && (dx * fx + dz * fz) / (d || 1) > 0.35) { bd = d; best = n; } }
  if (best) { best._face = Math.atan2(W.fx - best.x, W.fy - best.y); return runEvent(best.talk, best); }
  for (const r of [0.75, 1.15]) {
    const tx = Math.round(W.fx + fx * r), ty = Math.round(W.fy + fz * r), o = m.objs[tx + "," + ty];
    if (o) return runEvent(o);
  }
}
async function runEvent(fn, arg) {
  W.lock++; W.held = {}; W.joy = null;
  try { await fn(arg); } catch (e) { console.error(e); }
  W.lock = Math.max(0, W.lock - 1);
  save();
}
function blockedAt(m, x, y) {
  const r = 0.28;
  for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) { const tx = Math.round(x + ox), ty = Math.round(y + oy); if (!walkable(m, tx, ty)) return true; }
  return false;
}
async function arrive() {
  const m = curMap(), ch = tileAt(m, W.px, W.py);
  if (m.trig) { const tr = m.trig[W.px + "," + W.py]; if (tr) { await runEvent(tr); return; } }
  if (/[0-9]/.test(ch) && m.warps[ch]) { const w = m.warps[ch]; if (w.cond && !w.cond()) { if (w.no) { await runEvent(w.no); pushBack(); } return; } await warpTo(w.to, w.tx, w.ty, w.dir); return; }
  if (ch === "*" && m.enc && !m.grey) { W.encSteps = (W.encSteps || 0) + 1; if (W.encSteps > 3 && Math.random() < (m.enc.rate || 0.09) * 1.4) { W.encSteps = 0; runEvent(async () => { await encounterFx(); await encounter(m); }); } }
}
function pushBack() { W.fx -= Math.sin(W.ang) * 0.6; W.fy -= Math.cos(W.ang) * 0.6; W.px = Math.round(W.fx); W.py = Math.round(W.fy); }
async function encounterFx() { const f = $("#flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); await wait(650); }
async function warpTo(map, x, y, dir) {
  W.lock++;
  const f = $("#fade"); f.classList.add("on"); await wait(300);
  W.map = map; W.fx = W.px = x; W.fy = W.py = y; W.dir = dir || W.dir; W.ang = dirAngle(W.dir); R3.snap = true;
  S.pos = { map, x, y, dir: W.dir };
  const m = curMap();
  showBanner(m);
  await wait(150); f.classList.remove("on");
  W.lock--;
  save();
  if (m.onEnter) await runEvent(m.onEnter);
}
function showBanner(m) { const b = $("#banner"); b.innerHTML = `<b>${esc(m.name)}</b><small>${esc(m.en || "")}</small>`; b.classList.remove("go"); void b.offsetWidth; b.classList.add("go"); }
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - (W.last || t)) / 1000); W.last = t;
  if (!S || !curMap()) return;
  if (B) { battleFrame(dt, t / 1000); return; }
  const m = curMap();
  let vx = 0, vy = 0;
  if (canMove()) {
    const h = W.held || {}; if (h.up) vy -= 1; if (h.down) vy += 1; if (h.left) vx -= 1; if (h.right) vx += 1;
    if (W.joy) { vx = W.joy[0]; vy = W.joy[1]; }
  }
  const L = Math.hypot(vx, vy);
  W.isMoving = L > 0.1;
  if (W.isMoving) {
    const sp = 3.6 * Math.min(1, L) * dt; vx /= L; vy /= L;
    W.ang = Math.atan2(vx, vy);
    W.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? "right" : "left") : (vy > 0 ? "down" : "up");
    const nx = W.fx + vx * sp, ny = W.fy + vy * sp;
    if (!blockedAt(m, nx, W.fy)) W.fx = nx;
    if (!blockedAt(m, W.fx, ny)) W.fy = ny;
    const tx = Math.round(W.fx), ty = Math.round(W.fy);
    if (tx !== W.px || ty !== W.py) { W.px = tx; W.py = ty; S.pos = { map: W.map, x: tx, y: ty, dir: W.dir }; arrive(); }
  }
  r3Frame(dt, t / 1000);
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
