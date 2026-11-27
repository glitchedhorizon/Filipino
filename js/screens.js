// ===================== SCREENS, MENUS & STORY HELPERS =====================
G._back = null;
G.back = () => { if (G._back) G._back(); else closeUI(); };
const F = k => !!(S.flags[k]);
const setF = (k, v) => { S.flags[k] = v === undefined ? true : v; save(); };
function setObj(f, e) { S.obj = [f, e]; drawObj(); }
function drawObj() { const o = $("#obj"); if (!S || !S.obj) { o.style.display = "none"; return; } o.style.display = ""; o.innerHTML = `🎯 ${esc(fill(S.obj[0]))}<small>${esc(fill(S.obj[1]))}</small>`; }
function qStart(id) { if (!S.quests[id]) { S.quests[id] = "on"; toast(`📋 Bagong pakiusap: <b>${QUESTS[id].t}</b><br><small>New request: ${QUESTS[id].en}</small>`); save(); } }
const qOn = id => S.quests[id] === "on";
const qDone = id => S.quests[id] === "done";
function qFinish(id, piso, items) {
  S.quests[id] = "done"; S.piso += piso || 0;
  for (const k in items || {}) S.items[k] = (S.items[k] || 0) + items[k];
  toast(`✅ Tapos: <b>${QUESTS[id].t}</b> +₱${piso || 0}${items ? " + " + Object.keys(items).map(k => ITEMS[k].name + " ×" + items[k]).join(", ") : ""}`);
  save();
}
function give(k, n) { S.items[k] = (S.items[k] || 0) + (n || 1); toast(`Nakuha · Got: <b>${ITEMS[k].name}</b>${n > 1 ? " ×" + n : ""}`); save(); }
function findWord(f) { for (const ch in WORDS) for (const w of WORDS[ch]) if (w.f === f) return Object.assign({ ch: +ch }, w); return null; }

// Teach new words with a card (story-integrated lessons)
function teach(list, by) {
  list = list.filter(f => !S.known[f]);
  if (!list.length) return Promise.resolve();
  return new Promise(res => {
    let i = 0;
    const draw = () => {
      const w = findWord(list[i]);
      app().innerHTML = `<div class="panel narrow teach"><div class="qtag">📱 SINAGNET · Bagong Salita! <small>New word${list.length > 1 ? ` ${i + 1}/${list.length}` : ""}</small></div>
        <div class="card-word"><div class="cw-f">${esc(w.f)} ${speakBtn(w.f)}</div><div class="say">🗣 ${esc(w.say || "")}</div>
        <div class="cw-e">${esc(w.e)}</div>${w.ex ? `<div class="ex">“${esc(w.ex[0])}”<br><small>${esc(w.ex[1])}</small></div>` : ""}${w.note ? `<div class="ex">💡 ${esc(w.note)}</div>` : ""}</div>
        ${by ? `<div class="dim small center">Natutunan mula kay ${esc(by)} · Learned from ${esc(by)}</div>` : ""}
        <button class="btn gold" id="tnext">${i < list.length - 1 ? "Susunod · Next" : "Naintindihan ko! · Got it!"}</button></div>`;
      $("#tnext").onclick = () => { S.known[w.f] = true; if (!S.words[w.f]) S.words[w.f] = { m: 0, r: 0, x: 0 }; i++; if (i < list.length) draw(); else { closeUI(); save(); res(); } };
    };
    draw();
  });
}
function chapterCard(n, sub) {
  return new Promise(res => {
    const t = CHAPTER_TITLES[n] || ["Itutuloy...", "To be continued..."];
    app().innerHTML = `<div class="chcard" id="chc"><div class="chn">${esc(t[0])}</div><div class="che">${esc(t[1])}</div>${sub ? `<p class="dim">${sub}</p>` : ""}<div class="dim small">tap ▶</div></div>`;
    $("#chc").onclick = () => { closeUI(); res(); };
  });
}
async function narrate(lines) { for (const l of lines) await say("", l[0], l[1]); }

// ---------- battles from the world ----------
function fight(team, opts) {
  opts = opts || {};
  return new Promise(res => {
    if (!S.party.some(u => S.mons[u].hp > 0)) { toast("Pagod ang koponan! · Your team is exhausted!"); return res("lose"); }
    battle(team, Object.assign({}, opts, { onEnd: async (won, lost) => {
      closeUI();
      if (lost) { const s = S.safe; await warpTo(s.map, s.x, s.y, "down"); return res("lose"); }
      res(won ? "win" : "run");
    } }));
  });
}
async function encounter(m) {
  const e = m.enc, n = Math.min(3, rnd(1, e.max || 3));
  const team = [];
  for (let i = 0; i < n; i++) team.push([pick(e.wild), rnd(e.lv[0], e.lv[1]), 1]);
  const r = await fight(team, { ch: S.ch });
  if (r === "win") for (const t of team) S.cnt[t[0]] = (S.cnt[t[0]] || 0) + 1;
}

// ---------- title & character creation ----------
G.title = () => {
  const sv = loadSave();
  G._back = null;
  app().innerHTML = `<div class="title">
    <div class="logo-art">${creatureSVG("lagablab")}${creatureSVG("silahis")}${creatureSVG("banoy")}</div>
    <h1>DIWA<span>CODE</span></h1>
    <div class="tag">Isang kuwento sa Sinagnet · A story of Sinagnet</div>
    <div class="col">
      ${sv && sv.v === 2 ? `<button class="btn gold" onclick="G.cont()">Magpatuloy · Continue<br><small>${esc(sv.name)} · Kabanata ${sv.chap + 1}</small></button>` : ""}
      <button class="btn" onclick="G.create()">Bagong Laro · New Game</button>
    </div>
    <div class="dim small">Galaw: arrows/WASD o D-pad · Usap: Space/Enter o Ⓐ · Menu: M o ☰</div></div>`;
};
G.cont = () => { S = loadSave(); closeUI(); applyFlags(); placePlayer(); drawObj(); };
function applyFlags() { for (const k in S.flags) if (k.startsWith("chest_") && S.flags[k]) { const [, mp, x, y] = k.split(":").length === 3 ? ["", ...k.slice(6).split(":")] : []; if (mp && MAPS[mp]) MAPS[mp].set(+x, +y, "o"); } }
function placePlayer() {
  const p = S.pos; W.map = p.map; W.px = p.x; W.py = p.y; W.dir = p.dir || "down";
  W.follower = { x: p.x, y: p.y }; showBanner(curMap());
}
const LOOK = { gender: "lalaki", skin: 1, style: "short", hair: "#2a1a12", shirt: "#e0384a", diff: "katamtaman" };
G.create = () => {
  if (loadSave() && !confirm("Burahin ang lumang save? (Overwrite your old save?)")) return;
  const opt = (k, v, label, extra) => `<button class="opt ${LOOK[k] === v ? "sel" : ""}" onclick="LOOK['${k}']=${typeof v === "number" ? v : `'${v}'`};G.create2()" ${extra || ""}>${label}</button>`;
  G.create2 = () => {
    const name = $("#nm") ? $("#nm").value : "";
    app().innerHTML = `<div class="panel narrow"><h2>Sino ka? <small>Who are you?</small></h2>
      <div class="creator"><canvas id="pv" width="96" height="96"></canvas><div>
      <label>Pangalan <small>(Name)</small></label><input id="nm" maxlength="12" placeholder="Pangalan" value="${esc(name)}">
      <label>Kasarian <small>(Gender)</small></label><div class="opts">${opt("gender", "lalaki", "Lalaki · Boy")}${opt("gender", "babae", "Babae · Girl")}</div></div></div>
      <label>Kulay ng balat <small>(Skin)</small></label><div class="opts">${SKIN.map((c, i) => opt("skin", i, "", `style="background:${c};width:38px;height:30px"`)).join("")}</div>
      <label>Buhok <small>(Hair)</small></label><div class="opts">${opt("style", "short", "Maikli · Short")}${opt("style", "long", "Mahaba · Long")}${opt("style", "bun", "Nakapusod · Bun")}</div>
      <div class="opts">${["#2a1a12", "#5a3a1a", "#111111", "#a0522d", "#d8b060"].map(c => opt("hair", c, "", `style="background:${c};width:38px;height:24px"`)).join("")}</div>
      <label>Damit <small>(Shirt)</small></label><div class="opts">${["#e0384a", "#2b5cff", "#f5c542", "#4fd18b", "#b36bff", "#ffffff"].map(c => opt("shirt", c, "", `style="background:${c};width:38px;height:24px"`)).join("")}</div>
      <label>Hirap <small>(Difficulty)</small></label><div class="opts">${Object.entries(DIFF).map(([k, d]) => opt("diff", k, `${d.name} · ${d.en}`)).join("")}</div>
      <p class="dim small">${LOOK.diff === "madali" ? "Multiple choice, weaker enemies." : LOOK.diff === "katamtaman" ? "Multiple choice + sentence building." : "Type answers in Filipino, tougher enemies."}</p>
      <button class="btn gold" onclick="G.begin()">Simulan ang kuwento · Begin</button>
      <button class="btn" onclick="G.title()">← Bumalik</button></div>`;
    const c = $("#pv").getContext("2d"); c.imageSmoothingEnabled = false; c.save(); c.scale(3, 3);
    drawPerson(c, 0, 2, lookFrom(LOOK), "down", 0); c.restore();
  };
  G.create2();
};
function lookFrom(L) { return { skin: SKIN[L.skin], hair: L.hair, shirt: L.shirt, style: L.style, pants: L.gender === "babae" ? "#3a2a5a" : "#2a3a6a", skirt: null }; }
G.begin = () => {
  const name = ($("#nm").value || "").trim().replace(/[<>"'{}]/g, "") || (LOOK.gender === "babae" ? "Maya" : "Jay");
  S = newState(name, LOOK.diff, LOOK.gender, lookFrom(LOOK));
  closeUI(); placePlayer(); save();
  runEvent(EV.prologue);
};

// ---------- main menu ----------
G.menu = () => {
  G._back = G.menu;
  const lead = S.party.slice(0, 3).map(u => { const m = S.mons[u], st = stats(m); return `<div class="ps">${creatureSVG(m.sp)}<small>${SPECIES[m.sp].name} Lv${m.lvl}</small>${hpbar(m.hp, st.hp)}</div>`; }).join("");
  const ct = CHAPTER_TITLES[Math.min(S.chap + 1, CHAPTER_TITLES.length - 1)];
  app().innerHTML = `<div class="top"><button class="mini" onclick="closeUI()">✕</button><div class="ttl">${esc(S.name)}</div><div class="stat">₱${S.piso} · 📖 ${wikaCount()}</div></div>
    <div class="panel"><div class="dim small">${ct ? esc(ct[0]) : ""}</div>${S.obj ? `<div>🎯 ${esc(fill(S.obj[0]))} <small class="dim">${esc(fill(S.obj[1]))}</small></div>` : ""}
    <div class="party-strip">${lead || '<div class="dim">Wala ka pang Diwa · No Diwa yet</div>'}</div></div>
    <div class="grid">
      <button class="tile" onclick="G.partyScr()">👥<b>Koponan</b><small>Party</small></button>
      <button class="tile" onclick="G.bag()">🎒<b>Gamit</b><small>Items</small></button>
      <button class="tile" onclick="G.questLog()">📋<b>Pakiusap</b><small>Requests</small></button>
      <button class="tile" onclick="G.wordsScr()">📖<b>Salita</b><small>Words</small></button>
      <button class="tile" onclick="G.dex()">📕<b>Talaan</b><small>Diwa list</small></button>
      <button class="tile" onclick="G.settings()">⚙️<b>Ayos</b><small>Settings</small></button>
    </div>
    <button class="btn gold" onclick="save();toast('Na-save! · Saved!')">💾 I-save · Save</button>
    <button class="btn" onclick="closeUI()">Bumalik sa laro · Back to game</button>`;
};
G.bag = () => {
  const its = Object.keys(S.items).filter(k => S.items[k] > 0);
  app().innerHTML = `${topbar("🎒 Gamit · Items")}<div class="panel"><div class="mlist">${its.map(k => `<div class="mrow"><div class="ico">${ITEMS[k].key ? "🔑" : "🧪"}</div><div><b>${ITEMS[k].name}</b> ×${S.items[k]}<br><small>${ITEMS[k].en}</small></div>${ITEMS[k].key ? "" : `<button class="btn" onclick="G.useOut('${k}')">Gamitin</button>`}</div>`).join("") || '<div class="dim">Walang laman · Empty</div>'}</div></div>`;
};
G.useOut = k => {
  const it = ITEMS[k];
  app().innerHTML = `${topbar("🎒 " + it.name, "G.bag()")}<div class="panel">${monPicker(S.party, "G.useOn_" + k)}</div>`;
  G["useOn_" + k] = u => {
    const m = S.mons[u], st = stats(m);
    if (it.use === "revive" ? m.hp > 0 : m.hp <= 0 && it.use !== "revive") return toast("Hindi puwede · Can't use on that one.");
    S.items[k]--;
    if (it.use === "heal" || it.use === "revive") m.hp = Math.min(st.hp, m.hp + Math.floor(st.hp * it.amt));
    if (it.use === "sp") m.spc = Math.min(st.sp, m.spc + Math.floor(st.sp * it.amt));
    save(); toast(`${it.name} → ${SPECIES[m.sp].name}`); G.bag();
  };
};
G.questLog = () => {
  const ids = Object.keys(S.quests);
  app().innerHTML = `${topbar("📋 Pakiusap · Requests")}<div class="panel">
    ${ids.length ? ids.sort((a, b) => (S.quests[a] === "done") - (S.quests[b] === "done")).map(id => { const q = QUESTS[id]; const c = q.need ? ` (${Math.min(q.need, (S.cnt[q.cnt] || 0) - (S.cnt["_" + id] || 0))}/${q.need})` : ""; return `<div class="quest ${S.quests[id]}"><b>${S.quests[id] === "done" ? "✅" : "📌"} ${q.t}</b> <small>${q.en}${S.quests[id] === "on" ? c : ""}</small><div class="small">${esc(q.d)}</div><div class="dim small">${esc(q.de)} — ${q.from}</div></div>`; }).join("") : '<div class="dim">Wala pang pakiusap. Tingnan ang board sa Kapihan Sinag! · No requests yet.</div>'}</div>`;
};

// ---------- Lab terminal (in Kapihan and in digital hubs) ----------
G.terminal = (canDive) => {
  G._back = () => G.terminal(canDive);
  app().innerHTML = `<div class="top"><button class="mini" onclick="closeUI()">✕</button><div class="ttl">💻 Ugat Lab Terminal</div><div class="stat">₱${S.piso} · 📖 ${wikaCount()}</div></div>
    <div class="grid">
      <button class="tile" onclick="G.lab()">🧬<b>Ebolusyon</b><small>Evolve · Gising</small></button>
      <button class="tile" onclick="G.convert()">💾<b>Convert</b><small>Scanned Diwa</small></button>
      <button class="tile" onclick="G.train()">💪<b>Ensayo</b><small>Training</small></button>
      <button class="tile" onclick="G.partyScr()">👥<b>Koponan</b><small>Party · Farm</small></button>
      <button class="tile" onclick="G.rest()">🛏️<b>Pahinga</b><small>Heal all</small></button>
      <button class="tile" onclick="G.shop()">🛒<b>Tindahan</b><small>Shop</small></button>
    </div>
    ${canDive ? `<h3>Pumasok sa Sinagnet <small>Dive into Sinagnet</small></h3><div class="col">${DIVES.filter(d => d.cond()).map((d, i) => `<button class="btn gold" onclick="G.dive(${DIVES.indexOf(d)})">🌐 ${d.name} <small>${d.en}</small></button>`).join("")}</div>` : ""}
    <button class="btn" onclick="closeUI()">Isara · Close</button>`;
};
G.rest = () => { for (const u of S.party.concat(S.farm)) healMon(S.mons[u]); save(); toast("Nakapagpahinga na ang lahat! <small>Everyone is healed.</small>"); };
G.dive = i => { closeUI(); const d = DIVES[i]; runEvent(async () => { await say("", "Kumokonekta sa Sinagnet...", "Connecting to Sinagnet..."); await warpTo(d.map, d.x, d.y, "up"); }); };

// ---------- egg choice ----------
function chooseEgg() {
  return new Promise(res => {
    const eggs = [["pitik", "#ffb380", "#e8452c", "Apoy · Fire", "Matapang at malakas umatake. Brave, strong attacks."], ["patak", "#a8d4ff", "#2a6fb8", "Tubig · Water", "Matibay at marunong manggamot. Sturdy, learns healing."], ["bulak", "#f2f7ff", "#7fd3ff", "Hangin · Wind", "Napakabilis. Very fast."]];
    app().innerHTML = `<div class="panel"><h2>Pumili ng Itlog <small>Choose your partner's egg</small></h2><div class="eggs">
      ${eggs.map(e => `<button class="egg" data-id="${e[0]}">${eggSVG(e[1], e[2])}<b>${e[3]}</b><div class="small dim">${e[4]}</div></button>`).join("")}</div></div>`;
    document.querySelectorAll(".egg").forEach(b => b.onclick = () => {
      const id = b.dataset.id;
      if (!confirm(`${SPECIES[id].stage ? "" : ""}Piliin ang itlog na ito? · Choose this egg?`)) return;
      const m = newMon(id, 3); m.bond = 3; addMon(m); S.scan[id] = 0; save();
      app().innerHTML = `<div class="panel center"><div class="big-art hatch">${creatureSVG(id)}</div><h2>${SPECIES[id].name}!</h2>
        <p class="fil">${esc(SPECIES[id].fil)}</p><p class="dim">${esc(SPECIES[id].en)}</p>
        <p>Pagkatao · Personality: <b>${PERS[m.pers].name}</b> (${PERS[m.pers].en})</p><button class="btn gold" id="hok">Sige!</button></div>`;
      $("#hok").onclick = () => { closeUI(); res(id); };
    });
  });
}

// ---------- boot ----------
document.addEventListener("DOMContentLoaded", () => {
  buildWorld();
  W.map = "bahay"; S = null;
  worldInit();
  G.title();
});
