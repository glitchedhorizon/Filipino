// ===================== DIWA CODE — game engine =====================
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
const SAVE_KEY = "diwacode_save_v1";
const DIFF = { madali: { name: "Madali", en: "Easy", enemy: 0.78, opts: 3 }, katamtaman: { name: "Katamtaman", en: "Normal", enemy: 0.9, opts: 4 }, mahirap: { name: "Mahirap", en: "Hard", enemy: 1.05, opts: 4 } };

let S = null; // game state

// ---------- save / load ----------
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function loadSave() { try { const t = localStorage.getItem(SAVE_KEY); return t ? JSON.parse(t) : null; } catch (e) { return null; } }

function newState(name, diff, gender, look) {
  return { v: 2, name, diff, gender, look, ch: 1, chap: 0, flags: {}, cnt: {}, quests: {}, known: {}, introduced: {},
    pos: { map: "bahay", x: 2, y: 2, dir: "down" }, safe: { map: "bahay", x: 2, y: 2 },
    party: [], farm: [], mons: {}, uid: 1, scan: {}, dex: { seen: {}, owned: {} }, words: {}, sents: {},
    items: { gamot: 3, kendi: 1 }, piso: 50, cp: 0, gisingOpen: false, tr: false, playMs: 0, stats: { right: 0, wrong: 0, battles: 0 } };
}

// ---------- words ----------
function allWordsIntro() {
  const out = [];
  for (const ch in WORDS) for (const w of WORDS[ch]) if (S.known[w.f]) out.push(Object.assign({ ch: +ch }, w));
  return out;
}
function mastery(f) { return (S.words[f] && S.words[f].m) || 0; }
function wikaCount() { let n = 0; for (const f in S.words) if (S.words[f].m >= 3) n++; return n; }
function recordWord(f, ok) {
  const w = S.words[f] || (S.words[f] = { m: 0, r: 0, x: 0 });
  if (ok) { w.r++; w.m = Math.min(5, w.m + 1); } else { w.x++; w.m = Math.max(0, w.m - 1); }
  ok ? S.stats.right++ : S.stats.wrong++;
}
let VOCAB_MAP = null;
function vocabMap() {
  if (VOCAB_MAP) return VOCAB_MAP;
  VOCAB_MAP = {};
  for (const ch in WORDS) for (const w of WORDS[ch]) if (!w.f.includes(" ")) VOCAB_MAP[w.f] = Object.assign({ ch: +ch }, w);
  return VOCAB_MAP;
}

// ---------- TTS ----------
let FIL_VOICE = null;
function findVoice() {
  if (!("speechSynthesis" in window)) return;
  const vs = speechSynthesis.getVoices();
  FIL_VOICE = vs.find(v => /^(fil|tl)/i.test(v.lang)) || null;
}
if ("speechSynthesis" in window) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; }
function speak(t) {
  if (!FIL_VOICE) return;
  const u = new SpeechSynthesisUtterance(t); u.voice = FIL_VOICE; u.lang = FIL_VOICE.lang; u.rate = 0.85;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function speakBtn(t) { return FIL_VOICE ? `<button class="mini" onclick="event.stopPropagation();speak('${esc(t).replace(/'/g, "\\'")}')">🔊</button>` : ""; }

// ---------- monsters ----------
function newMon(spId, lvl, opts) {
  opts = opts || {};
  const m = { uid: S.uid++, sp: spId, lvl: lvl || 1, exp: 0, bonus: { hp: 0, sp: 0, atk: 0, def: 0, int: 0, res: 0, spd: 0 }, trained: 0,
    bond: 0, pers: opts.pers || pick(Object.keys(PERS)), skills: speciesSkills(spId), hp: 1, spc: 1 };
  if (opts.bonus) for (const k in m.bonus) m.bonus[k] += opts.bonus;
  const st = stats(m); m.hp = st.hp; m.spc = st.sp;
  return m;
}
function stats(m) {
  const b = SPECIES[m.sp].base, L = m.lvl, p = PERS[m.pers].stat, o = {};
  o.hp = Math.floor(2 * b.hp * L / 100 + L + 12 + m.bonus.hp);
  o.sp = Math.floor(b.sp * L / 45 + 10 + m.bonus.sp);
  for (const k of ["atk", "def", "int", "res", "spd"]) o[k] = Math.floor(2 * b[k] * L / 100 + 5 + m.bonus[k]);
  o[p] = Math.floor(o[p] * 1.1);
  return o;
}
const expNeed = L => Math.floor(12 + L * L * 1.15);
function giveExp(m, amt) {
  const cap = STAGE_CAP[SPECIES[m.sp].stage];
  if (m.lvl >= cap) return 0;
  const before = m.lvl, old = stats(m);
  m.exp += Math.floor(amt);
  while (m.lvl < cap && m.exp >= expNeed(m.lvl)) { m.exp -= expNeed(m.lvl); m.lvl++; }
  if (m.lvl >= cap) m.exp = 0;
  const nw = stats(m);
  if (m.hp > 0) m.hp = Math.min(nw.hp, m.hp + (nw.hp - old.hp));
  m.spc = Math.min(nw.sp, m.spc + (nw.sp - old.sp));
  return m.lvl - before;
}
function healMon(m) { const st = stats(m); m.hp = st.hp; m.spc = st.sp; }
function addMon(m) {
  S.mons[m.uid] = m; S.dex.owned[m.sp] = true; S.dex.seen[m.sp] = true;
  if (S.party.length < 6 && memUsed() + SPECIES[m.sp].mem <= memCap()) S.party.push(m.uid); else S.farm.push(m.uid);
}
function memCap() { return 14 + 6 * S.chap; }
function memUsed(list) { return (list || S.party).reduce((t, u) => t + SPECIES[S.mons[u].sp].mem, 0); }
function addSkills(m, list) {
  for (const s of list) if (!m.skills.includes(s)) m.skills.push(s);
  while (m.skills.length > 6) { // drop the weakest
    let wi = 0, wp = 1e9;
    m.skills.forEach((s, i) => { const p = SKILLS[s].pow || 30; if (p < wp) { wp = p; wi = i; } });
    m.skills.splice(wi, 1);
  }
}
function evoOptions(m) {
  const sp = SPECIES[m.sp], out = [];
  for (const to of sp.evo) out.push({ to, kind: "evo", req: EVO_REQ[SPECIES[to].stage], needG: !!SPECIES[to].gising });
  if (!sp.gising && SPECIES[m.sp + "_g"]) out.push({ to: m.sp + "_g", kind: "gising", req: GISING_REQ[sp.stage], needG: true });
  return out;
}
function devoOptions(m) {
  const sp = SPECIES[m.sp], out = [];
  for (const to of PREV[m.sp] || []) out.push({ to, kind: "devo" });
  if (sp.gising) out.push({ to: sp.baseForm, kind: "revert" });
  return out;
}
function reqCheck(m, o) {
  if (o.needG && !S.gisingOpen) return { ok: false, parts: [["Gising: sarado (closed)", false]] };
  const r = o.req, w = wikaCount();
  const parts = [[`Lv ${r.lvl}`, m.lvl >= r.lvl], [`Wika ${r.wika}`, w >= r.wika], [`Pagsasama ${r.bond}`, m.bond >= r.bond]];
  return { ok: parts.every(p => p[1]), parts };
}

// ---------- question engine ----------
let lastQ = null;
function pickWord(pool) {
  pool = pool || allWordsIntro();
  let tot = 0;
  const ws = pool.map(w => { let x = Math.pow(6 - mastery(w.f), 1.6) * (w.ch === S.ch ? 1.7 : 1); if (w.f === lastQ) x *= 0.05; tot += x; return x; });
  let r = Math.random() * tot;
  for (let i = 0; i < pool.length; i++) { r -= ws[i]; if (r <= 0) { lastQ = pool[i].f; return pool[i]; } }
  return pool[0];
}
function sentPool() { const out = []; for (const ch in SENTENCES) if (S.introduced[ch]) for (const s of SENTENCES[ch]) out.push(Object.assign({ ch: +ch }, s)); return out; }
function distract(word, field, n, pool) {
  pool = pool || allWordsIntro();
  let cand = pool.filter(w => w[field] !== word[field] && norm(w.e) !== norm(word.e));
  const same = shuffle(cand.filter(w => w.ch === word.ch)), other = shuffle(cand.filter(w => w.ch !== word.ch));
  cand = same.slice(0, n).concat(other);
  // pad with words from all chapters if too few introduced yet
  if (cand.length < n) for (const ch in WORDS) for (const w of shuffle(WORDS[ch])) if (cand.length < n + 4 && w.f !== word.f && !cand.find(c => c.f === w.f)) cand.push(Object.assign({ ch: +ch }, w));
  return cand.slice(0, n).map(w => w[field]);
}
function makeQ(kind, pool) {
  const d = S.diff, nOpt = DIFF[d].opts;
  const sents = sentPool();
  if (kind === "hard" && sents.length) return buildQ(pick(sents));
  const w = pickWord(pool), m = mastery(w.f);
  let type;
  if (kind === "hard") type = d === "mahirap" ? "type" : "en2fil";
  else if (d === "madali") type = m < 3 ? "fil2en" : "en2fil";
  else if (d === "katamtaman") type = m <= 1 ? "fil2en" : m <= 3 ? "en2fil" : (Math.random() < 0.5 ? "en2fil" : "build");
  else type = m <= 1 ? "fil2en" : m <= 2 ? "en2fil" : (Math.random() < 0.6 ? "type" : "build");
  if (d !== "madali" && sents.length && Math.random() < 0.1) type = "build";
  if (type === "build") { const sp = sents.filter(s => s.ch <= S.ch); if (sp.length) return buildQ(pick(sp)); type = "en2fil"; }
  if (type === "fil2en") return { type, word: w, prompt: w.f, sub: "Ano ang ibig sabihin? (What does it mean?)", answer: w.e, options: shuffle([w.e, ...distract(w, "e", nOpt - 1, pool)]) };
  if (type === "en2fil") return { type, word: w, prompt: w.e, sub: "Paano sabihin sa Filipino? (Say it in Filipino)", answer: w.f, options: shuffle([w.f, ...distract(w, "f", nOpt - 1, pool)]) };
  return { type: "type", word: w, prompt: w.e, sub: "I-type sa Filipino (Type it in Filipino)", answer: w.f };
}
function buildQ(s) {
  const toks = s.f.split(" ");
  let extra = [];
  if (S.diff === "mahirap") extra = distract({ f: "", e: "", ch: s.ch }, "f", 2).filter(x => !x.includes(" "));
  return { type: "build", sent: s, prompt: s.e, sub: "Buuin ang pangungusap (Build the sentence)", answer: s.f, tokens: shuffle(toks.concat(extra)) };
}

// Ask a question; resolves to true/false.
function ask(kind, opts) {
  opts = opts || {};
  return new Promise(resolve => {
    const q = makeQ(kind, opts.pool);
    const box = document.createElement("div");
    box.className = "qwrap";
    let built = [];
    const head = `<div class="qtag">${opts.title || "Sagutin! · Answer!"}</div>
      <div class="qprompt">${esc(q.prompt)} ${q.type === "fil2en" ? speakBtn(q.prompt) : ""}</div><div class="qsub">${q.sub}</div>`;
    function body() {
      if (q.options) return `<div class="qopts">${q.options.map((o, i) => `<button class="qopt" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
      if (q.type === "type") return `<input class="qin" id="qin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="..."><button class="btn gold" id="qgo">Suriin · Check</button>`;
      return `<div class="qbuilt" id="qbuilt">${built.map((t, i) => `<button class="tok on" data-b="${i}">${esc(t)}</button>`).join("") || '<span class="dim">Pindutin ang mga salita · Tap the words</span>'}</div>
        <div class="qtoks">${q.tokens.map((t, i) => `<button class="tok" data-t="${i}" ${built._used && built._used.includes(i) ? "disabled" : ""}>${esc(t)}</button>`).join("")}</div>
        <button class="btn gold" id="qgo">Suriin · Check</button>`;
    }
    function draw() { box.innerHTML = `<div class="qcard">${head}${body()}</div>`; bind(); }
    function bind() {
      box.querySelectorAll(".qopt").forEach(b => b.onclick = () => done(q.options[+b.dataset.i] === q.answer, q.options[+b.dataset.i]));
      const go = box.querySelector("#qgo");
      if (q.type === "type") {
        const inp = box.querySelector("#qin"); setTimeout(() => inp.focus(), 50);
        const f = () => done(norm(inp.value) === norm(q.answer), inp.value);
        go.onclick = f; inp.onkeydown = e => { if (e.key === "Enter") f(); };
      }
      if (q.type === "build") {
        built._used = built._used || [];
        box.querySelectorAll(".tok[data-t]").forEach(b => b.onclick = () => { built.push(q.tokens[+b.dataset.t]); built._used.push(+b.dataset.t); draw(); });
        box.querySelectorAll(".tok[data-b]").forEach(b => b.onclick = () => { const i = +b.dataset.b; built.splice(i, 1); built._used.splice(i, 1); draw(); });
        go.onclick = () => done(norm(built.join(" ")) === norm(q.answer), built.join(" "));
      }
    }
    function done(ok, given) {
      if (q.word) recordWord(q.word.f, ok);
      if (q.sent) { const r = S.sents[q.sent.f] || (S.sents[q.sent.f] = { r: 0, x: 0 }); ok ? (r.r++, S.stats.right++) : (r.x++, S.stats.wrong++); }
      const w = q.word;
      const info = w ? `<div class="qans"><b>${esc(w.f)}</b> ${speakBtn(w.f)} = ${esc(w.e)}${w.say ? `<div class="say">🗣 ${esc(w.say)}</div>` : ""}${w.ex ? `<div class="ex">“${esc(w.ex[0])}” — ${esc(w.ex[1])}</div>` : ""}${w.note ? `<div class="ex">💡 ${esc(w.note)}</div>` : ""}</div>`
        : `<div class="qans"><b>${esc(q.sent.f)}</b> ${speakBtn(q.sent.f)}<div class="ex">${esc(q.sent.e)}</div></div>`;
      box.innerHTML = `<div class="qcard ${ok ? "ok" : "bad"}"><div class="qres">${ok ? "Tama! ✓ <small>Correct!</small>" : "Mali ✗ <small>Not quite</small>"}</div>
        ${!ok && given ? `<div class="dim">Sagot mo: ${esc(given)}</div>` : ""}${info}
        <button class="btn ${ok ? "" : "gold"}" id="qnext">${ok ? "Sige! · Go!" : "Naintindihan ko · Got it"}</button></div>`;
      const fin = () => { if (box.parentNode) { box.remove(); resolve(ok); } };
      box.querySelector("#qnext").onclick = fin;
      if (ok) setTimeout(fin, 1300);
      save();
    }
    document.body.appendChild(box);
    draw();
  });
}

// ---------- generic UI ----------
const app = () => { const u = $("#ui"); u.classList.add("on"); u.scrollTop = 0; return u; };
function closeUI() { const u = $("#ui"); u.classList.remove("on"); u.innerHTML = ""; }
function topbar(title, back) {
  return `<div class="top"><button class="mini" onclick="${back || "G.back()"}">←</button><div class="ttl">${title}</div>
    <div class="stat">₱${S.piso} · 📖 ${wikaCount()}</div></div>`;
}
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.innerHTML = msg; document.body.appendChild(t);
  setTimeout(() => t.classList.add("out"), 1800); setTimeout(() => t.remove(), 2300);
}
function badge(spId) {
  const s = SPECIES[spId];
  return `<span class="badge" style="--c:${ELEM[s.el].color}">${ELEM[s.el].name}</span><span class="badge attr">${ATTR[s.attr].icon} ${ATTR[s.attr].name}</span>`;
}
function hpbar(cur, max, cls) { const p = Math.max(0, Math.min(100, cur / max * 100)); return `<div class="bar ${cls || ""}"><i style="width:${p}%"></i></div>`; }

// Highlight known vocabulary inside a Filipino line
function glossLine(t) {
  const vm = vocabMap();
  return esc(t).replace(/[A-Za-zÀ-ÿ'-]+/g, w => {
    const k = w.toLowerCase(), v = vm[k];
    if (v && S && S.known && S.known[v.f] && k.length > 2) return `<span class="gw" onclick="G.gloss(event,'${k}')">${w}</span>`;
    return w;
  });
}

function taliSVG() {
  return `<svg viewBox="0 0 100 100" class="diwa-svg"><circle cx="50" cy="50" r="40" fill="url(#tg)"/><defs><radialGradient id="tg"><stop offset="0" stop-color="#ffe066" stop-opacity=".6"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient></defs>
  <path d="M50 14 L59 38 L85 38 L64 54 L72 80 L50 64 L28 80 L36 54 L15 38 L41 38 Z" fill="#ffd84a" stroke="#c99a00" stroke-width="2"/>
  <ellipse cx="44" cy="48" rx="3.5" ry="4.5" fill="#1a1a2e"/><ellipse cx="56" cy="48" rx="3.5" ry="4.5" fill="#1a1a2e"/><path d="M45 57 Q50 61 55 57" stroke="#1a1a2e" stroke-width="2" fill="none"/></svg>`;
}

// ===================== SCREENS =====================
const G = {};
window.G = G;

G.gloss = (ev, k) => {
  ev.stopPropagation();
  const v = vocabMap()[k];
  document.querySelectorAll(".gpop").forEach(x => x.remove());
  const p = document.createElement("div"); p.className = "gpop";
  p.innerHTML = `<b>${esc(v.f)}</b> = ${esc(v.e)}${v.say ? `<br><small>🗣 ${esc(v.say)}</small>` : ""}`;
  document.body.appendChild(p);
  const r = ev.target.getBoundingClientRect();
  p.style.left = Math.max(8, Math.min(window.innerWidth - 220, r.left)) + "px"; p.style.top = (r.top + window.scrollY - 54) + "px";
  setTimeout(() => p.remove(), 2600);
};

// ===================== BATTLE =====================
let B = null;
function mkUnit(side, m, mul) {
  const st = stats(m);
  if (side === "e") { const dm = DIFF[S.diff].enemy; for (const k in st) st[k] = Math.max(1, Math.floor(st[k] * dm)); st.hp = Math.floor(st.hp * (mul || 1)); m.hp = st.hp; m.spc = st.sp; }
  return { side, m, st, wait: 1000 / st.spd * (0.7 + Math.random() * 0.4), buf: { atk: 0, def: 0 }, guard: false };
}
function battle(team, opts) {
  const enemies = team.map(([sp, lv, mul]) => { const m = newMonTemp(sp, lv); S.dex.seen[sp] = true; return mkUnit("e", m, mul); });
  const alive = S.party.filter(u => S.mons[u].hp > 0);
  const act = alive.slice(0, 3).map(u => mkUnit("p", S.mons[u]));
  B = { e: enemies, p: act, bench: alive.slice(3), opts, log: opts.boss ? `⚔ ${opts.bossName || "BOSS"}!` : `May ${enemies.length} ligaw na Diwa! · ${enemies.length} wild Diwa appeared!`, right: 0, busy: false, mode: null, actor: null };
  S.stats.battles++;
  closeUI(); battleScene(!!opts.boss);
  renderB(); setTimeout(nextTurn, 1400);
}
function newMonTemp(sp, lv) {
  const m = { uid: 0, sp, lvl: lv, exp: 0, bonus: { hp: 0, sp: 0, atk: 0, def: 0, int: 0, res: 0, spd: 0 }, bond: 0, pers: pick(Object.keys(PERS)), skills: speciesSkills(sp), hp: 1, spc: 1 };
  // wild Diwa get one skill from the previous tier too
  if (SPECIES[sp].stage >= 2) addSkills(m, [SKILL_TREE[SPECIES[sp].el][Math.max(0, SPECIES[sp].stage - 3)][0]]);
  return m;
}
const allU = () => B.p.concat(B.e);
const aliveU = side => (side === "p" ? B.p : B.e).filter(u => u.m.hp > 0);
function timeline() {
  const sim = allU().filter(u => u.m.hp > 0).map(u => ({ u, w: u.wait }));
  const out = [];
  for (let k = 0; k < 8 && sim.length; k++) { sim.sort((a, b) => a.w - b.w); const f = sim[0]; out.push(f.u); const d = f.w; sim.forEach(s => s.w -= d); f.w = 1000 / f.u.st.spd; }
  return out;
}
function renderB() {
  const tl = timeline();
  const card = (u, i) => {
    const s = SPECIES[u.m.sp], dead = u.m.hp <= 0, isAct = B.actor === u;
    const target = B.mode && !dead && ((B.mode.side === u.side));
    return `<div class="bu ${u.side} ${dead ? "dead" : ""} ${isAct ? "act" : ""} ${target ? "tgt" : ""}" id="u${u.side}${i}" ${target ? `onclick="G.tgt('${u.side}',${i})"` : ""}>
      <div class="bart">${creatureSVG(u.m.sp, { corrupt: u.side === "e" && B.opts.boss && u.m.sp !== "pipi" })}</div>
      <div class="bname">${s.name} <small>Lv${u.m.lvl}</small>${u.guard ? " 🛡" : ""}${u.buf.atk > 0 ? " ⬆" : ""}${u.buf.def > 0 ? " 🔰" : ""}</div>
      <div class="bbadges">${badge(u.m.sp)}</div>
      ${hpbar(u.m.hp, u.st.hp)}${u.side === "p" ? `<div class="nums">${u.m.hp}/${u.st.hp} HP · ${u.m.spc} SP</div>${hpbar(u.m.spc, u.st.sp, "sp")}` : ""}
    </div>`;
  };
  app().innerHTML = `<div class="battle ${B.opts.boss ? "boss" : ""}">
    <div class="tl">${tl.map(u => `<div class="tli ${u.side}">${creatureSVG(u.m.sp)}</div>`).join("")}<span class="dim small">← susunod · next</span></div>
    <div class="side e">${B.e.map(card).join("")}</div>
    <div class="blog">${B.log}</div>
    <div class="side p">${B.p.map(card).join("")}</div>
    <div class="cp"><span>Sabay-Arte</span>${hpbar(S.cp, 100, "cpbar")}<span>${S.cp}%</span></div>
    <div class="menu" id="menu">${menuHTML()}</div></div>`;
}
function menuHTML() {
  if (B.mode) return `<div class="dim">${B.mode.label} — pumili ng target · choose a target</div><button class="btn" onclick="G.cancel()">Kanselahin · Cancel</button>`;
  const u = B.actor;
  if (!u || u.side !== "p" || B.busy) return `<div class="dim">...</div>`;
  if (B.sub === "skills") return `<div class="skills">${u.m.skills.map(sk => { const s = SKILLS[sk]; const can = u.m.spc >= s.sp; return `<button class="sk" ${can ? "" : "disabled"} onclick="G.useSkill('${sk}')" style="--c:${ELEM[s.el].color}"><b>${s.name}</b><small>${s.en} · ${s.pow ? "Lakas " + s.pow + " · " : ""}${s.tgt === "all" ? "Lahat · " : ""}${s.sp} SP</small></button>`; }).join("")}</div><button class="btn" onclick="G.sub(null)">← Bumalik</button>`;
  if (B.sub === "items") { const its = Object.keys(S.items).filter(k => S.items[k] > 0); return `<div class="skills">${its.map(k => `<button class="sk" onclick="G.useItem('${k}')"><b>${ITEMS[k].name} ×${S.items[k]}</b><small>${ITEMS[k].en}</small></button>`).join("") || '<div class="dim">Walang gamit · No items</div>'}</div><button class="btn" onclick="G.sub(null)">← Bumalik</button>`; }
  if (B.sub === "switch") return `<div class="skills">${B.bench.filter(x => S.mons[x].hp > 0).map(x => { const m = S.mons[x]; return `<button class="sk" onclick="G.doSwitch(${x})"><b>${SPECIES[m.sp].name} Lv${m.lvl}</b><small>${m.hp}/${stats(m).hp} HP</small></button>`; }).join("") || '<div class="dim">Walang kapalit · No one on the bench</div>'}</div><button class="btn" onclick="G.sub(null)">← Bumalik</button>`;
  return `<div class="who-turn">Ikaw na, <b>${SPECIES[u.m.sp].name}</b>! <small>Your turn</small></div><div class="mgrid">
    <button class="btn gold" onclick="G.act('atake')">⚔ Atake</button>
    <button class="btn" onclick="G.sub('skills')">✨ Kasanayan <small>Skills</small></button>
    <button class="btn" onclick="G.act('guard')">🛡 Depensa <small>Guard</small></button>
    <button class="btn" onclick="G.sub('items')">🎒 Gamit <small>Items</small></button>
    <button class="btn" onclick="G.sub('switch')">🔄 Palit <small>Switch</small></button>
    ${B.opts.boss ? "" : `<button class="btn" onclick="G.act('run')">🏃 Takbo <small>Run</small></button>`}
    ${S.cp >= 100 ? `<button class="btn cross" onclick="G.act('cross')">🌟 SABAY-ARTE <small>Cross Art</small></button>` : ""}
  </div>`;
}
G.sub = s => { B.sub = s; $("#menu").innerHTML = menuHTML(); };
G.cancel = () => { B.mode = null; G.tgt = G._tgt; renderB(); };

async function nextTurn() {
  if (checkEnd()) return;
  const live = allU().filter(u => u.m.hp > 0);
  live.sort((a, b) => a.wait - b.wait);
  const u = live[0], d = u.wait;
  live.forEach(x => x.wait -= d);
  u.wait = 1000 / u.st.spd;
  u.guard = false;
  for (const k in u.buf) if (u.buf[k] > 0) u.buf[k]--;
  B.actor = u; B.sub = null; B.mode = null; B.busy = false;
  renderB();
  if (u.side === "e") { B.busy = true; await wait(650); await enemyAct(u); B.busy = false; nextTurn(); }
}
function elemMul(skEl, defEl) {
  if (skEl === "wala") return 1;
  if (ELEM[skEl].beats.includes(defEl)) return 1.5;
  if (ELEM[defEl].beats.includes(skEl) && !ELEM[skEl].beats.includes(defEl)) return skEl === "liwanag" || skEl === "dilim" ? 1 : 0.75;
  if (skEl === defEl) return 0.75;
  return 1;
}
function attrMul(a, d) { if (ATTR[a].beats === d) return 1.4; if (ATTR[d].beats === a) return 0.8; return 1; }
function calcDmg(a, d, sk, mul, critCh) {
  const phys = sk.kind === "phys";
  let A = phys ? a.st.atk : a.st.int, D = phys ? d.st.def : d.st.res;
  if (a.buf.atk > 0) A *= 1.35; if (d.buf.def > 0) D *= 1.35;
  let dmg = ((2 * a.m.lvl / 5 + 2) * sk.pow * A / Math.max(1, D)) / 50 + 2;
  const em = elemMul(sk.el, SPECIES[d.m.sp].el), am = attrMul(SPECIES[a.m.sp].attr, SPECIES[d.m.sp].attr);
  dmg *= em * am * mul * (0.9 + Math.random() * 0.12);
  const crit = Math.random() < critCh; if (crit) dmg *= 1.5;
  if (d.guard) dmg *= 0.5;
  return { dmg: Math.max(1, Math.floor(dmg)), crit, eff: em * am };
}
async function hitFx(u, txt, cls) {
  const i = (u.side === "p" ? B.p : B.e).indexOf(u);
  const el = document.getElementById("u" + u.side + i);
  if (!el) return;
  el.classList.add("hit");
  const f = document.createElement("div"); f.className = "float " + (cls || ""); f.textContent = txt; el.appendChild(f);
  await wait(550);
}
async function doAttack(a, targets, sk, mul, critCh) {
  await atkFx(a, targets.filter(t => t.m.hp > 0), sk);
  for (const d of targets) {
    if (d.m.hp <= 0) continue;
    const r = calcDmg(a, d, sk, mul, critCh);
    d.m.hp = Math.max(0, d.m.hp - r.dmg);
    let note = r.crit ? " KRITIKAL!" : "";
    if (r.eff >= 1.4) note += " Epektibo!"; else if (r.eff < 0.9) note += " Mahina...";
    B.log = `${SPECIES[a.m.sp].name}: <b>${sk.name}</b> → ${SPECIES[d.m.sp].name} −${r.dmg}${note}`;
    renderB();
    await hitFx(d, "-" + r.dmg + (r.crit ? "!" : ""), r.eff >= 1.4 ? "eff" : "");
    if (d.m.hp <= 0) { B.log += ` · ${SPECIES[d.m.sp].name} natalo!`; }
  }
  renderB(); await wait(250);
}
async function doSupport(a, sk, targets) {
  for (const t of targets) {
    if (sk.kind === "heal") { const h = Math.floor(t.st.hp * sk.heal); t.m.hp = Math.min(t.st.hp, t.m.hp + h); B.log = `${SPECIES[a.m.sp].name}: <b>${sk.name}</b> → ${SPECIES[t.m.sp].name} +${h} HP`; renderB(); await hitFx(t, "+" + h, "heal"); }
    if (sk.kind === "buff") { t.buf[sk.buff] = 3; B.log = `${SPECIES[a.m.sp].name}: <b>${sk.name}</b>!`; renderB(); await hitFx(t, sk.buff === "atk" ? "ATK↑" : "DEF↑", "heal"); }
  }
}

// Player actions
G.act = async kind => {
  if (B.busy) return;
  const u = B.actor;
  if (kind === "atake") return selectTarget(SKILLS.atake, "atake");
  if (kind === "suri") {
    B.busy = true; renderB();
    const ok = await ask("", { title: "◎ SURI — sagutin para mag-scan · Answer to scan the enemies" });
    if (ok) { B.right++; S.cp = Math.min(100, S.cp + 12); }
    const add = ok ? 18 : 5;
    for (const e of B.e) if (!SPECIES[e.m.sp].boss && e.m.hp > 0) S.scan[e.m.sp] = Math.min(200, (S.scan[e.m.sp] || 0) + add);
    const weak = B.e.filter(e => e.m.hp > 0).map(e => `${SPECIES[e.m.sp].name}: mahina sa ${Object.keys(ELEM).filter(k => ELEM[k].beats.includes(SPECIES[e.m.sp].el)).map(k => ELEM[k].name).join("/") || "—"}`).join(" · ");
    B.log = `◎ Scan +${add}% · ${weak}`; renderB(); await wait(1100); return nextTurn();
  }
  if (kind === "guard") { B.busy = true; u.guard = true; u.wait *= 0.6; B.log = `${SPECIES[u.m.sp].name} ay nagdepensa. · guards.`; renderB(); await wait(500); return nextTurn(); }
  if (kind === "run") {
    B.busy = true; renderB();
    const ok = await ask("", { title: "Tumakas! Sagutin para makatakas · Answer to escape" });
    if (ok) { B.log = "Nakatakas ka! · You escaped!"; renderB(); await wait(600); return endBattle(null); }
    B.log = "Hindi nakatakas! · Couldn't escape!"; renderB(); await wait(500); return nextTurn();
  }
  if (kind === "cross") {
    B.busy = true; renderB();
    const ok = await ask("hard", { title: "🌟 SABAY-ARTE — buuin para sa lakas! · Build it for power!" });
    if (!ok) { S.cp = 50; B.log = "Nabigo ang Sabay-Arte... · The Cross Art fizzled."; renderB(); await wait(700); return nextTurn(); }
    S.cp = 0;
    const team = aliveU("p");
    const lead = team.reduce((a, b) => (b.m.lvl > a.m.lvl ? b : a));
    const fake = { m: lead.m, st: { atk: 0, int: 0 }, buf: { atk: 0 } };
    fake.st.atk = fake.st.int = Math.floor(team.reduce((t, x) => t + Math.max(x.st.atk, x.st.int), 0) / team.length * (1 + 0.25 * (team.length - 1)));
    B.log = "🌟 <b>SABAY-ARTE!</b> Sama-sama! · All together!"; renderB(); await wait(500);
    await doAttack(fake, aliveU("e"), { name: "Sabay-Arte", el: "wala", pow: 140, kind: "phys" }, 1.2, 0.2);
    return nextTurn();
  }
};
G.useSkill = sk => { const s = SKILLS[sk]; if (B.actor.m.spc < s.sp) return; selectTarget(s, sk); };
function selectTarget(s, id) {
  if (s.tgt === "all") return execSkill(id, aliveU("e"));
  if (s.tgt === "self") return execSkill(id, [B.actor]);
  if (s.tgt === "allies") return execSkill(id, aliveU("p"));
  const side = s.tgt === "ally" ? "p" : "e";
  if (side === "e" && aliveU("e").length === 1) return execSkill(id, aliveU("e"));
  B.mode = { side, id, label: s.name }; renderB();
}
G.tgt = (side, i) => { if (!B.mode) return; const id = B.mode.id; B.mode = null; execSkill(id, [(side === "p" ? B.p : B.e)[i]]); };
async function execSkill(id, targets) {
  if (B.busy) return;
  B.busy = true; B.mode = null; renderB();
  const u = B.actor, sk = SKILLS[id];
  if (id === "atake") { await doAttack(u, targets, sk, 1, 0.06); return nextTurn(); }
  const ok = await ask("", { title: `✦ ${sk.name} — sagutin para sa buong lakas! · Answer for full power!` });
  if (ok) { B.right++; S.cp = Math.min(100, S.cp + 12); }
  u.m.spc -= sk.sp;
  if (sk.kind === "heal" || sk.kind === "buff") { if (ok || Math.random() < 0.5) await doSupport(u, sk, targets); else { B.log = "Nabigo... · It failed."; renderB(); await wait(500); } }
  else await doAttack(u, targets, sk, ok ? 1.5 : 0.6, ok ? 0.2 : 0.03);
  nextTurn();
}
G.useItem = async k => {
  const it = ITEMS[k];
  const side = "p";
  const cands = B.p.filter(u => it.use === "revive" ? u.m.hp <= 0 : u.m.hp > 0);
  if (!cands.length) return toast("Walang magagamitan. · No valid target.");
  B.mode = { side, id: "item:" + k, label: it.name };
  G.tgt = async (sd, i) => {
    const t = B.p[i]; B.mode = null; G.tgt = G._tgt;
    if (it.use === "revive" ? t.m.hp > 0 : t.m.hp <= 0) { renderB(); return toast("Hindi puwede · Can't use on that one."); }
    B.busy = true; S.items[k]--;
    if (it.use === "heal" || it.use === "revive") { const h = Math.floor(t.st.hp * it.amt); t.m.hp = Math.min(t.st.hp, t.m.hp + h); }
    if (it.use === "sp") t.m.spc = Math.min(t.st.sp, t.m.spc + Math.floor(t.st.sp * it.amt));
    B.log = `Ginamit ang ${it.name} kay ${SPECIES[t.m.sp].name}.`; renderB(); await wait(600); nextTurn();
  };
  renderB();
};
G._tgt = G.tgt;
G.doSwitch = async uid => {
  B.busy = true;
  const u = B.actor, i = B.p.indexOf(u);
  const nu = mkUnit("p", S.mons[uid]); nu.wait = u.wait;
  B.bench = B.bench.filter(x => x !== uid); B.bench.push(u.m.uid);
  B.p[i] = nu;
  B.log = `Palit! ${SPECIES[u.m.sp].name} → ${SPECIES[nu.m.sp].name}`; renderB(); await wait(500); nextTurn();
};

async function enemyAct(u) {
  const allies = aliveU("e"), foes = aliveU("p");
  if (!foes.length) return;
  const usable = u.m.skills.filter(s => u.m.spc >= SKILLS[s].sp);
  const hurt = allies.find(a => a.m.hp < a.st.hp * 0.4);
  if (hurt && usable.includes("lunas") && Math.random() < 0.6) { u.m.spc -= SKILLS.lunas.sp; return doSupport(u, SKILLS.lunas, [hurt]); }
  const atk = usable.filter(s => SKILLS[s].pow > 0);
  let sk = "atake";
  if (atk.length && Math.random() < 0.7) sk = atk.sort((a, b) => SKILLS[b].pow - SKILLS[a].pow)[Math.random() < 0.6 ? 0 : rnd(0, atk.length - 1)];
  const s = SKILLS[sk];
  u.m.spc -= s.sp;
  let tg;
  if (s.tgt === "all") tg = foes;
  else { const weak = foes.filter(f => elemMul(s.el, SPECIES[f.m.sp].el) > 1); tg = [weak.length && Math.random() < 0.5 ? pick(weak) : pick(foes)]; }
  await doAttack(u, tg, s, 1, 0.06);
}

function checkEnd() {
  if (!aliveU("e").length) { endBattle(true); return true; }
  if (!aliveU("p").length) {
    if (B.bench.some(x => S.mons[x].hp > 0)) { // auto send in bench
      for (let i = 0; i < B.p.length; i++) if (B.p[i].m.hp <= 0) { const nx = B.bench.find(x => S.mons[x].hp > 0); if (nx) { B.bench = B.bench.filter(x => x !== nx); B.p[i] = mkUnit("p", S.mons[nx]); } }
      return false;
    }
    endBattle(false); return true;
  }
  // replace fainted actives with bench members
  for (let i = 0; i < B.p.length; i++) if (B.p[i].m.hp <= 0) { const nx = B.bench.find(x => S.mons[x].hp > 0); if (nx) { B.bench = B.bench.filter(x => x !== nx); B.bench.push(B.p[i].m.uid); B.p[i] = mkUnit("p", S.mons[nx]); } }
  return false;
}
function endBattle(won) {
  const opts = B.opts;
  $("#bhud").classList.remove("on"); $("#bhud").innerHTML = ""; document.querySelectorAll(".bfloat").forEach(x => x.remove()); BS.scene = null; BS.focus = null;
  if (won === null) { B = null; save(); return opts.onEnd(false); }
  if (!won) {
    const lost = Math.floor(S.piso * 0.25); S.piso -= lost;
    for (const u of S.party) healMon(S.mons[u]);
    save(); B = null;
    app().innerHTML = `<div class="panel center"><h2>Natalo ka... <small>You lost</small></h2><p>Dinala ka ni Tala sa ligtas na lugar. −₱${lost}</p><p class="dim">Tala brought you somewhere safe. Train, evolve, and try again!</p><button class="btn gold" id="lostok">Sige</button></div>`;
    $("#lostok").onclick = () => opts.onEnd(false, true);
    return;
  }
  // rewards
  let exp = 0, piso = 0;
  const scans = [];
  for (const e of B.e) {
    const s = SPECIES[e.m.sp];
    exp += e.m.lvl * (9 + s.stage * 5) * (opts.boss ? 2 : 1);
    piso += e.m.lvl * 3 + 5;
    if (!s.boss) { const add = 12 + Math.min(15, B.right * 3); S.scan[e.m.sp] = Math.min(200, (S.scan[e.m.sp] || 0) + add); scans.push([e.m.sp, add]); }
  }
  S.piso += piso;
  const activeIds = B.p.map(u => u.m.uid);
  const lines = [];
  for (const uid of S.party) {
    const m = S.mons[uid];
    const share = activeIds.includes(uid) ? (m.hp > 0 ? 1 : 0.5) : 0.5;
    const ups = giveExp(m, exp * share);
    if (activeIds.includes(uid)) m.bond += 2;
    lines.push(`<div class="rl">${creatureSVG(m.sp)}<div><b>${SPECIES[m.sp].name}</b> +${Math.floor(exp * share)} EXP ${ups ? `<span class="up">Lv ${m.lvl}!</span>` : ""}${m.lvl >= STAGE_CAP[SPECIES[m.sp].stage] ? ' <span class="dim">(MAX)</span>' : ""}${evoOptions(m).some(o => reqCheck(m, o).ok) ? ' <span class="evo">🧬 Puwede nang mag-ebolb!</span>' : ""}</div></div>`);
  }
  for (const uid of S.farm) giveExp(S.mons[uid], exp * 0.3);
  save(); B = null;
  const merged = {};
  scans.forEach(([s, a]) => merged[s] = (merged[s] || 0) + a);
  app().innerHTML = `<div class="panel"><h2>Panalo! 🎉 <small>Victory!</small></h2>
    <div>+₱${piso}${S.farm.length ? ` · Bukid +${Math.floor(exp * 0.3)} EXP bawat isa` : ""}</div>
    <div class="results">${lines.join("")}</div>
    ${Object.keys(merged).length ? `<h3>Scan</h3><div class="scans">${Object.entries(merged).map(([s, a]) => `<div class="sc">${creatureSVG(s)}<div>${SPECIES[s].name}<br><b>${S.scan[s]}%</b> <small>(+${a})</small>${S.scan[s] >= 100 ? '<br><span class="evo">💾 Convert!</span>' : ""}</div></div>`).join("")}</div>` : ""}
    <button class="btn gold" onclick="G._after()">Tuloy · Continue</button></div>`;
  G._after = () => opts.onEnd(true);
}

// ===================== LAB SCREENS =====================
function monPicker(list, onPick, extra) {
  return `<div class="mlist">${list.map(u => { const m = S.mons[u]; const s = SPECIES[m.sp]; return `<button class="mrow" onclick="${onPick}(${u})">${creatureSVG(m.sp)}<div><b>${s.name}</b> <small>Lv${m.lvl}/${STAGE_CAP[s.stage]} · ${STAGES[s.stage]}</small><br>${badge(m.sp)}${extra ? extra(m) : ""}</div></button>`; }).join("")}</div>`;
}
G.lab = () => {
  app().innerHTML = `${topbar("🧬 Ebolusyon", "G.back()")}<div class="panel"><p class="dim">Pumili ng Diwa · Choose a Diwa. Wika (words mastered): <b>${wikaCount()}</b></p>
    ${monPicker(S.party.concat(S.farm), "G.evoView", m => (evoOptions(m).some(o => reqCheck(m, o).ok) ? ' <span class="evo">🧬 Handa!</span>' : ""))}</div>`;
};
G.evoView = uid => {
  const m = S.mons[uid], s = SPECIES[m.sp], st = stats(m);
  const known = id => S.dex.seen[id] || S.dex.owned[id];
  const opt = o => {
    const t = SPECIES[o.to];
    if (o.kind === "devo" || o.kind === "revert") return `<div class="evo-opt">${creatureSVG(o.to)}<div><b>${t.name}</b> <small>${STAGES[t.stage]}</small><br><small>${o.kind === "devo" ? "Bumalik sa Lv1, pero may permanenteng dagdag na lakas · Back to Lv1 with permanent stat bonus" : "Bumalik sa dating anyo · Return to normal form"}</small></div><button class="btn" onclick="G.doEvo(${uid},'${o.to}','${o.kind}')">${o.kind === "devo" ? "De-ebolb" : "Ibalik"}</button></div>`;
    const rc = reqCheck(m, o);
    return `<div class="evo-opt ${o.kind === "gising" ? "gising" : ""}">${creatureSVG(o.to, { cls: known(o.to) ? "" : "sil" })}<div><b>${known(o.to) ? t.name : "???"}</b> <small>${STAGES[t.stage]}${o.kind === "gising" ? " · GISING" : ""}</small><br>${rc.parts.map(p => `<span class="${p[1] ? "okc" : "noc"}">${p[1] ? "✓" : "✗"} ${p[0]}</span>`).join(" ")}</div>
      <button class="btn ${rc.ok ? "gold" : ""}" ${rc.ok ? "" : "disabled"} onclick="G.doEvo(${uid},'${o.to}','${o.kind}')">${o.kind === "gising" ? "Gisingin" : "Ebolb"}</button></div>`;
  };
  const ev = evoOptions(m), dv = devoOptions(m);
  app().innerHTML = `${topbar(s.name, "G.lab()")}<div class="panel">
    <div class="mon-head"><div class="big-art">${creatureSVG(m.sp)}</div><div>
      <h2>${s.name} <small>Lv${m.lvl}/${STAGE_CAP[s.stage]}</small></h2>
      <div>${STAGES[s.stage]} <small>(${STAGE_EN[s.stage]})</small> · ${badge(m.sp)}</div>
      <div>Pagkatao: <b>${PERS[m.pers].name}</b> <small>${PERS[m.pers].en}, +${PERS[m.pers].stat.toUpperCase()}</small></div>
      <div>Pagsasama <small>(Bond)</small>: <b>${m.bond}</b> · EXP ${m.exp}/${expNeed(m.lvl)}</div>
      <p class="fil small">${esc(s.fil)}</p><p class="dim small">${esc(s.en)}</p></div></div>
    <div class="statgrid">${["hp", "sp", "atk", "def", "int", "res", "spd"].map(k => `<div><small>${k.toUpperCase()}</small><b>${st[k]}</b>${m.bonus[k] ? `<i>+${m.bonus[k]}</i>` : ""}</div>`).join("")}</div>
    <div class="skl">${m.skills.map(k => `<span class="badge" style="--c:${ELEM[SKILLS[k].el].color}">${SKILLS[k].name}</span>`).join("")}</div>
    <h3>Ebolusyon <small>Evolve</small></h3>${ev.length ? ev.map(opt).join("") : '<div class="dim">Pinakamataas na anyo · Final form</div>'}
    ${!S.gisingOpen && s.stage >= 3 ? '<div class="dim small">🔒 Gising: mabubuksan sa Kabanata 4 · unlocks in Chapter 4</div>' : ""}
    <h3>De-ebolusyon <small>De-evolve</small></h3>${dv.length ? dv.map(opt).join("") : '<div class="dim">Wala · None</div>'}
  </div>`;
};
G.doEvo = (uid, to, kind) => {
  const m = S.mons[uid], from = m.sp;
  if (kind === "devo") {
    const g = Math.floor(m.lvl / 3);
    for (const k in m.bonus) m.bonus[k] += k === "hp" ? Math.floor(m.lvl / 2) : g;
    m.lvl = 1; m.exp = 0;
  }
  m.sp = to; m.bond += kind === "revert" ? 0 : 5;
  addSkills(m, speciesSkills(to));
  healMon(m);
  S.dex.owned[to] = S.dex.seen[to] = true;
  // party memory might overflow after evolving: move extras to farm
  while (memUsed() > memCap() && S.party.length > 1) S.farm.push(S.party.pop());
  save();
  app().innerHTML = `<div class="panel center evo-anim"><div class="evo-from">${creatureSVG(from)}</div><div class="evo-flash"></div><div class="evo-to">${creatureSVG(to)}</div>
    <h2>${kind === "gising" ? "GISING!" : kind === "devo" ? "De-ebolusyon!" : kind === "revert" ? "Ibinalik!" : "Ebolusyon!"}</h2>
    <p><b>${SPECIES[from].name}</b> → <b>${SPECIES[to].name}</b></p><p class="fil small">${esc(SPECIES[to].fil)}</p>
    <button class="btn gold" onclick="G.evoView(${uid})">Sige!</button></div>`;
};

G.convert = () => {
  const list = Object.keys(S.scan).filter(k => S.scan[k] > 0 && SPECIES[k]).sort((a, b) => S.scan[b] - S.scan[a]);
  app().innerHTML = `${topbar("💾 Convert", "G.back()")}<div class="panel"><p class="dim">Kapag 100%+ ang scan, puwede mong i-convert ang Diwa. 200% = mas malakas! · At 100%+ scan you can convert. 200% gives a stronger Diwa.</p>
    <div class="mlist">${list.map(k => `<div class="mrow">${creatureSVG(k)}<div><b>${SPECIES[k].name}</b> <small>${STAGES[SPECIES[k].stage]}</small><br>${badge(k)} ${hpbar(Math.min(100, S.scan[k]), 100, "prog")}<b>${S.scan[k]}%</b></div>
      <button class="btn ${S.scan[k] >= 100 ? "gold" : ""}" ${S.scan[k] >= 100 ? "" : "disabled"} onclick="G.doConvert('${k}')">Convert</button></div>`).join("") || '<div class="dim">Wala pang na-scan. Lumaban para mag-scan! · Nothing scanned yet. Battle to scan!</div>'}</div></div>`;
};
G.doConvert = k => {
  const bonus = S.scan[k] >= 200 ? 3 : 0;
  S.scan[k] -= 100;
  const m = newMon(k, 1, { bonus }); addMon(m); save();
  toast(`Na-convert si <b>${SPECIES[k].name}</b>!${bonus ? " (+lakas)" : ""} → ${S.party.includes(m.uid) ? "Koponan" : "Bukid"}`);
  G.convert();
};

// ---------- training ----------
G.train = () => {
  app().innerHTML = `${topbar("💪 Ensayo", "G.back()")}<div class="panel"><p class="dim">Mag-ensayo gamit ang Filipino! Bawat tamang sagot = +1 sa napiling stat at EXP. · Train with Filipino drills: each correct answer = +1 to a stat and some EXP.</p>
    ${monPicker(S.party.concat(S.farm), "G.trainPick", m => `<br><small>Ensayo: ${m.trained}/${trainCap(m)}</small>`)}</div>`;
};
const trainCap = m => 10 + m.lvl * 2;
G.trainPick = uid => {
  const m = S.mons[uid];
  const left = trainCap(m) - m.trained;
  app().innerHTML = `${topbar("💪 " + SPECIES[m.sp].name, "G.train()")}<div class="panel center"><div class="big-art">${creatureSVG(m.sp)}</div>
    <p>Natitirang ensayo · Training left: <b>${left}</b></p>
    ${left > 0 ? `<div class="grid">${[["hp", "Buhay (HP)"], ["atk", "Lakas (ATK)"], ["def", "Tibay (DEF)"], ["int", "Talino (INT)"], ["res", "Tatag (RES)"], ["spd", "Bilis (SPD)"], ["sp", "Enerhiya (SP)"]].map(([k, n]) => `<button class="tile" onclick="G.drill(${uid},'${k}')"><b>${n}</b><small>${stats(m)[k]}</small></button>`).join("")}</div>` : '<p class="dim">Umabot na sa hangganan. Mag-level up para mag-ensayo pa! · Limit reached — level up to train more.</p>'}</div>`;
};
G.drill = async (uid, stat) => {
  const m = S.mons[uid];
  let ok = 0;
  const n = Math.min(5, trainCap(m) - m.trained);
  app().innerHTML = `<div class="panel center"><div class="big-art">${creatureSVG(m.sp)}</div><h3>Ensayo: ${stat.toUpperCase()}</h3></div>`;
  for (let i = 0; i < n; i++) if (await ask("", { title: `Ensayo ${i + 1}/${n}` })) ok++;
  m.bonus[stat] += stat === "hp" ? ok * 2 : ok; m.trained += n;
  const ups = giveExp(m, ok * (6 + m.lvl * 2));
  if (ok >= 4) m.bond += 1;
  save();
  app().innerHTML = `<div class="panel center"><div class="big-art">${creatureSVG(m.sp)}</div><h2>${ok}/${n} tama!</h2><p>${stat.toUpperCase()} +${stat === "hp" ? ok * 2 : ok}${ups ? ` · <span class="up">Lv ${m.lvl}!</span>` : ""}${ok >= 4 ? " · Pagsasama +1" : ""}</p>
    <button class="btn gold" onclick="G.trainPick(${uid})">Sige</button></div>`;
};

// ---------- party / farm ----------
G.partyScr = () => {
  const row = (u, where, i) => { const m = S.mons[u], s = SPECIES[m.sp], st = stats(m); return `<div class="mrow">${creatureSVG(m.sp)}<div><b>${s.name}</b> <small>Lv${m.lvl} · ${STAGES[s.stage]} · Mem ${s.mem}</small><br>${hpbar(m.hp, st.hp)}<small>${m.hp}/${st.hp} HP</small></div>
    <div class="col tight">${where === "p" ? `${i > 0 ? `<button class="mini" onclick="G.pmove(${i},-1)">▲</button>` : ""}${S.party.length > 1 ? `<button class="mini" onclick="G.toFarm(${u})">→ Bukid</button>` : ""}` : `<button class="mini" onclick="G.toParty(${u})">→ Koponan</button>`}<button class="mini" onclick="G.evoView(${u})">ℹ</button></div></div>`; };
  app().innerHTML = `${topbar("👥 Koponan", "G.back()")}<div class="panel">
    <h3>Koponan <small>Party — first 3 fight, others are bench</small></h3><div class="dim">Memorya: ${memUsed()}/${memCap()} · ${S.party.length}/6</div>
    <div class="mlist">${S.party.map((u, i) => (i === 3 ? '<div class="dim small">— Reserba · Bench —</div>' : "") + row(u, "p", i)).join("")}</div>
    <h3>Bukid <small>Farm — gains 30% EXP from battles</small></h3>
    <div class="mlist">${S.farm.map(u => row(u, "f")).join("") || '<div class="dim">Walang laman · Empty</div>'}</div></div>`;
};
G.pmove = (i, d) => { const p = S.party; [p[i], p[i + d]] = [p[i + d], p[i]]; save(); G.partyScr(); };
G.toFarm = u => { S.party = S.party.filter(x => x !== u); S.farm.push(u); save(); G.partyScr(); };
G.toParty = u => {
  if (S.party.length >= 6) return toast("Puno na ang koponan (6). · Party is full.");
  if (memUsed() + SPECIES[S.mons[u].sp].mem > memCap()) return toast("Kulang ang memorya! · Not enough memory. Clear chapters to raise it.");
  S.farm = S.farm.filter(x => x !== u); S.party.push(u); save(); G.partyScr();
};

// ---------- shop ----------
G.shop = () => {
  app().innerHTML = `${topbar("🛒 Tindahan", "G.back()")}<div class="panel"><p class="fil">"Magandang araw! Ano ang gusto mong bilhin?"</p><p class="dim">"Good day! What would you like to buy?"</p>
    <div class="mlist">${Object.entries(ITEMS).map(([k, it]) => `<div class="mrow"><div class="ico">🧪</div><div><b>${it.name}</b> <small>×${S.items[k] || 0}</small><br><small>${it.en}</small></div><button class="btn ${S.piso >= it.price ? "gold" : ""}" ${S.piso >= it.price ? "" : "disabled"} onclick="G.buy('${k}')">₱${it.price}</button></div>`).join("")}</div></div>`;
};
G.buy = k => { const it = ITEMS[k]; if (S.piso < it.price) return; S.piso -= it.price; S.items[k] = (S.items[k] || 0) + 1; save(); toast(`Salamat! +1 ${it.name}`); G.shop(); };

// ---------- dex ----------
G.dex = () => {
  const ids = Object.keys(SPECIES).filter(k => !SPECIES[k].boss);
  const own = ids.filter(k => S.dex.owned[k]).length, seen = ids.filter(k => S.dex.seen[k]).length;
  app().innerHTML = `${topbar("📕 Talaan", "G.back()")}<div class="panel"><div class="dim">Nakita · Seen ${seen}/${ids.length} · Nakuha · Owned ${own}</div>
    ${[1, 2, 3, 4, 5].map(st => `<h3>${STAGES[st]} <small>${STAGE_EN[st]}</small></h3><div class="dexgrid">${ids.filter(k => SPECIES[k].stage === st).map(k => {
      const kn = S.dex.seen[k]; return `<button class="dx ${S.dex.owned[k] ? "own" : ""}" onclick="G.dexView('${k}')">${creatureSVG(k, { cls: kn ? "" : "sil" })}<small>${kn ? SPECIES[k].name : "???"}</small>${S.scan[k] ? `<i>${S.scan[k]}%</i>` : ""}</button>`; }).join("")}</div>`).join("")}</div>`;
};
G.dexView = k => {
  const s = SPECIES[k], kn = S.dex.seen[k];
  if (!kn) return toast("Hindi mo pa nakikita · Not seen yet.");
  const prev = (PREV[k] || []).concat(s.gising ? [s.baseForm] : []);
  const nxt = s.evo.concat(!s.gising && SPECIES[k + "_g"] ? [k + "_g"] : []);
  const chip = id => `<button class="chip" onclick="G.dexView('${id}')">${S.dex.seen[id] ? SPECIES[id].name : "???"}</button>`;
  app().innerHTML = `${topbar("📕 " + s.name, "G.dex()")}<div class="panel center"><div class="big-art">${creatureSVG(k)}</div><h2>${s.name}</h2><div>${STAGES[s.stage]} (${STAGE_EN[s.stage]}) · ${badge(k)}</div>
    <p class="fil">${esc(s.fil)}</p><p class="dim">${esc(s.en)}</p>
    <div class="dim">Scan: ${S.scan[k] || 0}% · Memorya ${s.mem}</div>
    ${prev.length ? `<div>Mula sa · From: ${prev.map(chip).join(" ")}</div>` : ""}
    ${nxt.length ? `<div>Nagiging · Becomes: ${nxt.map(chip).join(" ")}</div>` : ""}
    <div class="dim small">Kalakasan · Strong vs: ${ATTR[s.attr].beats ? ATTR[ATTR[s.attr].beats].name : "—"} (attr), ${ELEM[s.el].beats.map(e => ELEM[e].name).join(", ")} (skills)</div></div>`;
};

// ---------- words ----------
G.wordsScr = () => {
  const chs = Object.keys(WORDS).filter(c => WORDS[c].some(w => S.known[w.f]));
  app().innerHTML = `${topbar("📖 Salita · Words")}<div class="panel">
    <div class="row"><div>Wika (★3+): <b>${wikaCount()}</b> · Alam · Known ${Object.keys(S.known).length} · Tama ${S.stats.right} / Mali ${S.stats.wrong}</div><button class="btn gold" onclick="G.practice()">Sanayan <small>Practice ×10</small></button></div>
    <p class="dim small">Natututo ka ng bagong salita sa pakikipag-usap sa mga tao. · You learn new words by talking to people.</p>
    ${chs.map(c => `<h3>${LESSON_NAMES[c][0]} <small>${LESSON_NAMES[c][1]}</small></h3><div class="wlist">${WORDS[c].map(w => S.known[w.f] ? `<div class="wl"><b>${esc(w.f)}</b> ${speakBtn(w.f)}<span>${esc(w.e)}</span><i>${"★".repeat(mastery(w.f))}${"☆".repeat(5 - mastery(w.f))}</i></div>` : `<div class="wl dim"><b>???</b><span></span><span></span><i></i></div>`).join("")}</div>
      ${S.introduced[c] ? `<div class="sl">${SENTENCES[c].map(s => `<div><b>${esc(s.f)}</b> — <small>${esc(s.e)}</small></div>`).join("")}</div>` : ""}`).join("")}</div>`;
};
G.practice = async () => {
  let ok = 0;
  app().innerHTML = `<div class="panel center"><h2>Sanayan</h2></div>`;
  for (let i = 0; i < 10; i++) if (await ask("", { title: `Sanayan ${i + 1}/10` })) ok++;
  S.piso += ok * 3; save();
  app().innerHTML = `<div class="panel center"><h2>${ok}/10</h2><p>+₱${ok * 3}</p><button class="btn gold" onclick="G.wordsScr()">Sige</button></div>`;
};

// ---------- settings ----------
G.settings = () => {
  app().innerHTML = `${topbar("⚙️ Ayos", "G.back()")}<div class="panel">
    <label class="radio"><input type="checkbox" ${S.tr ? "checked" : ""} onchange="S.tr=this.checked;save()"> Laging ipakita ang salin sa kuwento · Always show translations in story</label>
    <label>Hirap · Difficulty</label>
    <div class="col">${Object.entries(DIFF).map(([k, d]) => `<label class="radio"><input type="radio" name="df" ${S.diff === k ? "checked" : ""} onchange="S.diff='${k}';save()"> ${d.name} · ${d.en}</label>`).join("")}</div>
    <p class="dim small">🔊 Boses: ${FIL_VOICE ? "Filipino voice found (" + esc(FIL_VOICE.name) + ")" : "No Filipino voice on this device — use the 🗣 pronunciation guides."}</p>
    <p class="dim small">Laro: ${S.stats.battles} laban · Tama ${S.stats.right} · Mali ${S.stats.wrong}</p>
    <button class="btn" onclick="G.title()">↩ Pamagat · Title screen</button>
    <button class="btn red" onclick="if(this.dataset.sure){try{localStorage.removeItem(SAVE_KEY)}catch(e){};location.reload()}else{this.dataset.sure=1;this.textContent='Sigurado ka? Pindutin ulit · Tap again to delete'}">Burahin ang Save · Delete save</button></div>`;
};


