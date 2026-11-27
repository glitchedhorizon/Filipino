// ===================== 3D BATTLE PRESENTATION =====================
const BS = { scene: null, objs: new Map(), fx: [], shake: 0, camT: 0, focus: null, intro: 0 };
const SLOT_P = [[-2.2, 2.6], [0, 3.0], [2.2, 2.6]], SLOT_E = [[-2.4, -2.6], [0, -3.1], [2.4, -2.6]];

function battleScene(boss, dig) {
  const sc = new THREE.Scene(); BS.scene = sc; BS.objs = new Map(); BS.fx = []; BS.intro = 0;
  sc.background = C(boss ? "#0a0206" : "#02030a"); sc.fog = new THREE.FogExp2(boss ? 0x12030a : 0x030614, 0.045);
  sc.add(new THREE.HemisphereLight(0x5a6aa0, 0x0a0410, 0.7));
  const key = new THREE.DirectionalLight(0xbfd0ff, 0.75); key.position.set(4, 9, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); sc.add(key);
  const rim = new THREE.DirectionalLight(boss ? 0xff2a4a : 0x2ad8ff, 1.1); rim.position.set(-5, 4, -8); sc.add(rim);
  // arena
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ map: tex("dfloor"), emissiveMap: tex("dfloorE"), emissive: C(boss ? "#ff6a8a" : "#8ae8ff"), emissiveIntensity: 0.28, roughness: 0.85, metalness: 0.15 }));
  floor.material.map = tex("dfloor").clone(); floor.material.map.repeat.set(9, 9); floor.material.map.needsUpdate = true;
  floor.material.emissiveMap = tex("dfloorE").clone(); floor.material.emissiveMap.repeat.set(9, 9); floor.material.emissiveMap.needsUpdate = true;
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const ringC = boss ? "#ff2a4a" : "#1ad8ff";
  [5.2, 7.5].forEach((r, i) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 6, 96), EMI(i ? "#6a2aff" : ringC, 2.2)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.02; sc.add(ring); BS.fx.push({ o: ring, spin: i ? -0.1 : 0.15 }); });
  // pillars of data
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, r = 11 + (i % 3) * 2, h = 3 + (i * 7) % 6;
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, h, 0.6), new THREE.MeshStandardMaterial({ color: C("#0a0716"), emissive: C(i % 2 ? ringC : "#6a2aff"), emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.6 }));
    p.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r); sc.add(p);
  }
  // floating particles
  const pg = new THREE.BufferGeometry(), N = 260, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 24; pos[i * 3 + 1] = Math.random() * 8; pos[i * 3 + 2] = (Math.random() - 0.5) * 24; }
  pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: C(ringC), size: 0.06, transparent: true, opacity: 0.8 })); sc.add(pts); BS.dust = pts;
  if (!R3.bcam) { R3.bcam = new THREE.PerspectiveCamera(48, R3.camera.aspect, 0.1, 200); }
  R3.bcam.position.set(0, 12, 14); R3.bcam.lookAt(0, 0, 0);
  BS.camPos = new THREE.Vector3(0, 12, 14); BS.camLook = new THREE.Vector3(0, 0.8, 0);
}
function unitObj(u) {
  if (u._obj) return u._obj;
  const o = buildCreature(u.m.sp);
  o.scale.multiplyScalar(1.45);
  BS.scene.add(o); u._obj = o; o.userData.base = null; o.userData.flash = 0;
  // shadow-glow disc under the creature
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), new THREE.MeshBasicMaterial({ color: u.side === "p" ? 0x1ad8ff : 0xff2a4a, transparent: true, opacity: 0.35 }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.03; o.add(disc);
  if (u.side === "e" && B && B.opts.boss && u.m.sp !== "pipi") o.traverse(x => { if (x.material && x.material.color && !x.material.emissiveIntensity) x.material.color.multiplyScalar(0.6); });
  return o;
}
function slotOf(u) {
  const arr = u.side === "p" ? B.p : B.e, i = arr.indexOf(u), n = arr.length;
  const S0 = u.side === "p" ? SLOT_P : SLOT_E;
  if (n === 1) return S0[1]; if (n === 2) return [[-1.4, S0[0][1]], [1.4, S0[0][1]]][i]; return S0[i];
}
function battleFrame(dt, t) {
  if (!BS.scene) return;
  BS.intro += dt;
  const live = new Set();
  for (const u of B.p.concat(B.e)) {
    const o = unitObj(u); live.add(o);
    const [x, z] = slotOf(u);
    const ud = o.userData;
    if (!ud.base) { ud.base = new THREE.Vector3(x, 0, z); o.position.copy(ud.base); }
    ud.base.set(x, 0, z);
    if (!ud.anim) o.position.lerp(ud.base, Math.min(1, dt * 6));
    o.rotation.y = u.side === "p" ? Math.PI : 0;
    animCreature(o, dt);
    const dead = u.m.hp <= 0;
    o.position.y += ((dead ? -1.5 : 0) - o.position.y) * Math.min(1, dt * (dead ? 2 : 8));
    if (B.actor === u && !dead) o.position.y = Math.sin(t * 6) * 0.04;
    if (ud.flash > 0) { ud.flash -= dt; o.traverse(m => { if (m.material && m.material.emissive) { if (m.userData.e0 == null) m.userData.e0 = m.material.emissiveIntensity; m.material.emissiveIntensity = ud.flash > 0 ? 4 : m.userData.e0; } }); }
  }
  for (const [u, o] of [...BS.objs]) {}
  BS.scene.children.forEach(o => { if (o.userData && o.userData.parts && !live.has(o)) BS.scene.remove(o); });
  for (const f of BS.fx) { if (f.spin) f.o.rotation.z += f.spin * dt; }
  if (BS.dust) BS.dust.rotation.y += dt * 0.03;
  // camera: intro sweep, then focus actor
  let want, look;
  if (BS.intro < 1.6) { const k = BS.intro / 1.6, a = -0.9 + k * 0.9; want = new THREE.Vector3(Math.sin(a) * 9, 3 + (1 - k) * 4, Math.cos(a) * 9); look = new THREE.Vector3(0, 0.6, -1.2); }
  else if (BS.focus) { const fp = BS.focus; want = new THREE.Vector3(fp.x * 0.35 + 2.2, 5.2, 10.5 + (fp.z > 0 ? 0.5 : -0.8)); look = new THREE.Vector3(fp.x * 0.25, 1.1, fp.z * 0.25 - 0.2); }
  else { want = new THREE.Vector3(2.2, 5.4, 10.8); look = new THREE.Vector3(0, 1.0, -0.2); }
  if (R3.bcam.aspect < 1) { const zf = Math.pow(1 / R3.bcam.aspect, 0.8); want.sub(look).multiplyScalar(zf).add(look); }
  BS.camPos.lerp(want, Math.min(1, dt * 2.5)); BS.camLook.lerp(look, Math.min(1, dt * 3));
  const cam = R3.bcam; cam.position.copy(BS.camPos);
  if (BS.shake > 0) { BS.shake -= dt; cam.position.x += (Math.random() - 0.5) * 0.25; cam.position.y += (Math.random() - 0.5) * 0.2; }
  cam.lookAt(BS.camLook);
  // particles/projectiles
  for (let i = BS.parts.length - 1; i >= 0; i--) { const p = BS.parts[i]; p.life -= dt; p.o.position.addScaledVector(p.v, dt); p.v.y -= dt * 4; p.o.material.opacity = Math.max(0, p.life / p.max); if (p.life <= 0) { BS.scene.remove(p.o); BS.parts.splice(i, 1); } }
  R3.renderPass.scene = BS.scene; R3.renderPass.camera = cam;
  R3.bloom.strength = 0.85; R3.bloom.threshold = 0.86;
  R3.composer.render();
  posFloats();
}
BS.parts = [];
function burst(pos, col, n) {
  for (let i = 0; i < (n || 26); i++) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: C(col), transparent: true }));
    o.position.copy(pos); BS.scene.add(o);
    const v = new THREE.Vector3((Math.random() - 0.5) * 6, Math.random() * 5, (Math.random() - 0.5) * 6);
    BS.parts.push({ o, v, life: 0.7, max: 0.7 });
  }
}
function tween(dur, fn) { return new Promise(res => { const t0 = performance.now(); const step = () => { const k = Math.min(1, (performance.now() - t0) / dur); fn(k); if (k < 1) requestAnimationFrame(step); else res(); }; step(); }); }
// Attack animation from a to each target
async function atkFx(a, targets, sk) {
  const ao = a._obj; if (!ao) return;
  const col = sk.el && ELEM[sk.el] ? ELEM[sk.el].color : "#ffffff";
  BS.focus = ao.position.clone();
  const tgt = targets.find(t => t._obj) || targets[0]; const to = tgt && tgt._obj ? tgt._obj.position.clone() : new THREE.Vector3();
  if (sk.kind === "phys" || sk.el === "wala") {
    const from = ao.position.clone(); ao.userData.anim = true;
    const dest = from.clone().lerp(to, 0.72);
    await tween(220, k => ao.position.lerpVectors(from, dest, k * k));
    for (const t of targets) if (t._obj) burst(t._obj.position.clone().setY(1), col, 22);
    BS.shake = 0.18;
    await tween(260, k => ao.position.lerpVectors(dest, from, k));
    ao.userData.anim = false;
  } else {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshBasicMaterial({ color: C(col) }));
    const light = new THREE.PointLight(C(col).getHex(), 2.5, 5); orb.add(light);
    const from = ao.position.clone().setY(1.2); orb.position.copy(from); BS.scene.add(orb);
    const dests = targets.filter(t => t._obj).map(t => t._obj.position.clone().setY(1));
    const end = dests.length > 1 ? dests.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(dests.length) : (dests[0] || to.clone().setY(1));
    await tween(380, k => { orb.position.lerpVectors(from, end, k); orb.position.y += Math.sin(k * Math.PI) * 1.2; orb.scale.setScalar(1 + k * (dests.length > 1 ? 3 : 0.5)); });
    BS.scene.remove(orb);
    for (const d of dests) burst(d, col, 30);
    BS.shake = 0.22;
  }
}
// Override: HUD rendering instead of HTML cards
const FLOATS = [];
function posFloats() {
  const cam = R3.bcam, el = $("#screen"), w = el.clientWidth, h = el.clientHeight;
  for (let i = FLOATS.length - 1; i >= 0; i--) {
    const f = FLOATS[i]; f.t += 0.016;
    if (!f.u._obj) continue;
    const v = f.u._obj.position.clone().setY(2.1 + f.t * 0.8).project(cam);
    f.el.style.left = ((v.x + 1) / 2 * w) + "px"; f.el.style.top = ((1 - v.y) / 2 * h) + "px"; f.el.style.opacity = Math.max(0, 1 - f.t * 0.9);
    if (f.t > 1.2) { f.el.remove(); FLOATS.splice(i, 1); }
  }
}
hitFx = async function (u, txt, cls) {
  if (u._obj) { u._obj.userData.flash = 0.15; }
  const el = document.createElement("div"); el.className = "bfloat " + (cls || ""); el.textContent = txt; $("#screen").appendChild(el);
  FLOATS.push({ el, u, t: 0 });
  renderB();
  await wait(420);
};
renderB = function () {
  const hud = $("#bhud"); if (!B) { hud.classList.remove("on"); return; }
  hud.classList.add("on");
  const tl = timeline();
  const epanel = B.e.map((u, i) => `<div class="hp-e ${u.m.hp <= 0 ? "dead" : ""}"><b>${SPECIES[u.m.sp].name}</b> <small>Lv${u.m.lvl}</small> ${badge(u.m.sp)}${hpbar(u.m.hp, u.st.hp, "hpred")}</div>`).join("");
  const ppanel = B.p.map((u, i) => `<div class="hp-p ${u.m.hp <= 0 ? "dead" : ""} ${B.actor === u ? "act" : ""}"><b>${SPECIES[u.m.sp].name}</b> <small>Lv${u.m.lvl}</small>${hpbar(u.m.hp, u.st.hp)}<div class="nums">${u.m.hp}/${u.st.hp} · ${u.m.spc} SP</div>${hpbar(u.m.spc, u.st.sp, "sp")}</div>`).join("");
  hud.innerHTML = `<div class="btop"><div class="tl">${tl.map(u => `<div class="tli ${u.side}"><img src="${portrait(u.m.sp)}" alt=""></div>`).join("")}</div><div class="epanels">${epanel}</div></div>
    <div class="bbot"><div class="blog">${B.log}</div><div class="ppanels">${ppanel}</div>
    <div class="cp"><span>SABAY-ARTE</span>${hpbar(S.cp, 100, "cpbar")}<span>${S.cp}%</span></div>
    <div class="menu" id="menu">${menuHTML()}</div></div>`;
  if (B.actor) BS.focus = B.actor._obj ? B.actor._obj.position.clone() : null;
};
menuHTML = function () {
  if (B.mode) {
    const arr = B.mode.side === "p" ? B.p : B.e;
    return `<div class="dim small">${B.mode.label}: pumili ng target · choose a target</div><div class="skills">${arr.map((u, i) => (B.mode.id.startsWith("item:") ? true : u.m.hp > 0) ? `<button class="sk" onclick="G.tgt('${B.mode.side}',${i})"><b>${SPECIES[u.m.sp].name}</b><small>${u.m.hp}/${u.st.hp} HP</small></button>` : "").join("")}</div><button class="btn" onclick="G.cancel()">← Kanselahin</button>`;
  }
  const u = B.actor;
  if (!u || u.side !== "p" || B.busy) return `<div class="dim small">${u && u.side === "e" ? "Kumikilos ang kalaban... · Enemy turn" : "..."}</div>`;
  if (B.sub === "skills") return `<div class="skills">${u.m.skills.map(sk => { const s = SKILLS[sk]; const can = u.m.spc >= s.sp; return `<button class="sk" ${can ? "" : "disabled"} onclick="G.useSkill('${sk}')" style="--c:${ELEM[s.el].color}"><b>${s.name}</b><small>${s.en} · ${s.pow ? "Lakas " + s.pow + " · " : ""}${s.tgt === "all" ? "Lahat · " : ""}${s.sp} SP</small></button>`; }).join("")}</div><div class="dim small">✦ Sasagot ka ng tanong para sa buong lakas · Answer a question to unleash full power</div><button class="btn" onclick="G.sub(null)">← Bumalik</button>`;
  if (B.sub === "items") { const its = Object.keys(S.items).filter(k => S.items[k] > 0 && !ITEMS[k].key); return `<div class="skills">${its.map(k => `<button class="sk" onclick="G.useItem('${k}')"><b>${ITEMS[k].name} ×${S.items[k]}</b><small>${ITEMS[k].en}</small></button>`).join("") || '<div class="dim">Walang gamit · No items</div>'}</div><button class="btn" onclick="G.sub(null)">← Bumalik</button>`; }
  if (B.sub === "switch") return `<div class="skills">${B.bench.filter(x => S.mons[x].hp > 0).map(x => { const m = S.mons[x]; return `<button class="sk" onclick="G.doSwitch(${x})"><b>${SPECIES[m.sp].name} Lv${m.lvl}</b><small>${m.hp}/${stats(m).hp} HP</small></button>`; }).join("") || '<div class="dim">Walang kapalit · No one on the bench</div>'}</div><button class="btn" onclick="G.sub(null)">← Bumalik</button>`;
  return `<div class="mgrid">
    <button class="btn gold" onclick="G.act('atake')">⚔ Atake</button>
    <button class="btn" onclick="G.sub('skills')">✦ Kasanayan <small>Skills</small></button>
    <button class="btn" onclick="G.act('suri')">◎ Suri <small>Scan</small></button>
    <button class="btn" onclick="G.act('guard')">⛨ Depensa <small>Guard</small></button>
    <button class="btn" onclick="G.sub('items')">⚗ Gamit <small>Items</small></button>
    <button class="btn" onclick="G.sub('switch')">⇄ Palit <small>Switch</small></button>
    ${B.opts.boss ? "" : `<button class="btn" onclick="G.act('run')">» Takbo <small>Run</small></button>`}
    ${S.cp >= 100 ? `<button class="btn cross" onclick="G.act('cross')">✸ SABAY-ARTE <small>Cross Art</small></button>` : ""}
  </div>`;
};
// creatureSVG/eggSVG now produce rendered 3D portraits
creatureSVG = function (spId, opts) { opts = opts || {}; return `<img class="diwa-svg ${opts.cls || ""} ${opts.corrupt ? "corrupt" : ""}" src="${portrait(spId)}" alt="${SPECIES[spId].name}" draggable="false">`; };
