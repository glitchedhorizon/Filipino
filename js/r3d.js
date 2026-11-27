// ===================== 3D ENGINE (Three.js) =====================
// World rendering, characters, procedural creatures, portraits, bloom.
const R3 = { renderer: null, composer: null, bloom: null, scene: null, camera: null, clock: null, mapGroup: null, anims: [], player: null, npcObjs: {}, follower: null, mode: "world", camPos: null, camLook: null, portraitR: null, portraitCache: {} };
const C = (hex) => new THREE.Color(hex);
const STD = (col, o) => new THREE.MeshStandardMaterial(Object.assign({ color: C(col), roughness: 0.75, metalness: 0.1 }, o || {}));
const EMI = (col, k) => new THREE.MeshStandardMaterial({ color: C("#000"), emissive: C(col), emissiveIntensity: k || 1.6, roughness: 1 });
const MATS = {};
function mat(key, fn) { return MATS[key] || (MATS[key] = fn()); }

// ---------- canvas textures ----------
function canvasTex(w, h, draw, rep) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]);
  t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}
const TEX = {};
function tex(key) {
  if (TEX[key]) return TEX[key];
  const T = {
    asphalt: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#1c1d22"; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }),
    roadline: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#1c1d22"; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } c.fillStyle = "#c9b44a"; c.fillRect(20, 58, 88, 10); }),
    sidewalk: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#4a4c55"; c.fillRect(0, 0, w, h); c.strokeStyle = "#33353c"; c.lineWidth = 4; c.strokeRect(0, 0, w, h); c.beginPath(); c.moveTo(64, 0); c.lineTo(64, h); c.stroke(); }),
    grass: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#1d3a1f"; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = ["#24482a", "#173018", "#2c5230"][i % 3]; c.fillRect(Math.random() * w, Math.random() * h, 2, 5); } }),
    dirt: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#4a3f30"; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.15})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }),
    wood: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#4a3020"; c.fillRect(0, 0, w, h); c.strokeStyle = "#2e1c12"; c.lineWidth = 3; for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let i = 0; i < 80; i++) { c.fillStyle = "rgba(255,200,150,.04)"; c.fillRect(Math.random() * w, Math.random() * h, 30, 1); } }),
    brick: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#5a4e44"; c.fillRect(0, 0, w, h); c.strokeStyle = "#3a322c"; c.lineWidth = 3; for (let y = 0; y < h; y += 21) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 21) % 2 ? 0 : 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 21); c.stroke(); } } for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.2})`; c.fillRect(Math.random() * w, Math.random() * h, 4, 4); } }),
    plaster: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#6b6258"; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.1})`; c.fillRect(Math.random() * w, Math.random() * h, 6, 6); } c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(0, h - 14, w, 14); }),
    roof: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#3a2320"; c.fillRect(0, 0, w, h); c.strokeStyle = "#241513"; c.lineWidth = 4; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }),
    dfloor: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#05070f"; c.fillRect(0, 0, w, h); c.strokeStyle = "#0e3a5a"; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); c.strokeStyle = "#0a2238"; c.beginPath(); c.moveTo(64, 0); c.lineTo(64, h); c.moveTo(0, 64); c.lineTo(w, 64); c.stroke(); c.fillStyle = "#1ad8ff"; c.fillRect(0, 0, 6, 6); }),
    dfloorE: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1ad8ff"; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); c.fillStyle = "#1ad8ff"; c.fillRect(0, 0, 6, 6); }),
    gfloor: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#121216"; c.fillRect(0, 0, w, h); c.strokeStyle = "#26262e"; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(120,120,140,.15)"; c.fillRect(Math.random() * w, Math.random() * h, 12, 2); } }),
    dwall: () => canvasTex(128, 256, (c, w, h) => { c.fillStyle = "#0b0716"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1b1030"; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); }),
    dwallE: () => canvasTex(128, 256, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ff2a6a"; c.lineWidth = 3; c.beginPath(); c.moveTo(20, h); c.lineTo(20, 140); c.lineTo(60, 100); c.lineTo(60, 30); c.moveTo(100, h); c.lineTo(100, 180); c.stroke(); c.fillStyle = "#ff2a6a"; c.fillRect(56, 24, 10, 10); c.strokeStyle = "#6a2aff"; c.strokeRect(3, 3, w - 6, h - 6); }),
    window: () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#ffb85a"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a1a10"; c.fillRect(30, 0, 4, h); c.fillRect(0, 30, w, 4); }),
    screen: () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#02141e"; c.fillRect(0, 0, w, h); c.fillStyle = "#1ad8ff"; for (let y = 6; y < h; y += 8) c.fillRect(6, y, 20 + Math.random() * 30, 3); }),
  };
  return (TEX[key] = T[key]());
}

// ---------- init ----------
function r3Init() {
  const cv = $("#cv");
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  R3.renderer = r;
  R3.scene = new THREE.Scene();
  R3.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  R3.clock = new THREE.Clock();
  R3.composer = new THREE.EffectComposer(r);
  R3.renderPass = new THREE.RenderPass(R3.scene, R3.camera);
  R3.composer.addPass(R3.renderPass);
  R3.bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.9, 0.5, 0.82);
  R3.composer.addPass(R3.bloom);
  R3.camPos = new THREE.Vector3(); R3.camLook = new THREE.Vector3();
  addEventListener("resize", r3Resize); r3Resize();
}
function r3Resize() {
  const el = $("#screen"), w = el.clientWidth, h = el.clientHeight;
  R3.renderer.setSize(w, h, false); R3.composer.setSize(w, h);
  R3.bloom.resolution.set(w / 2, h / 2);
  R3.camera.aspect = w / h; R3.camera.updateProjectionMatrix();
  if (R3.bcam) { R3.bcam.aspect = w / h; R3.bcam.updateProjectionMatrix(); }
}

// ---------- people ----------
function buildPerson(look) {
  const g = new THREE.Group();
  const skin = STD(look.skin, { roughness: 0.8 }), hair = STD(look.hair, { roughness: 0.6 }), shirt = STD(look.shirt, { roughness: 0.85 }), pants = STD(look.pants || "#1e2436");
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-0.11, 0.62, 0); legR.position.set(0.11, 0.62, 0); g.add(legL, legR);
  const lm = (grp) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.6, 0.18), pants); b.position.y = -0.3; b.castShadow = true; grp.add(b); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.1, 0.26), STD("#111")); sh.position.set(0, -0.58, 0.04); grp.add(sh); };
  lm(legL); lm(legR);
  if (look.skirt) box(0.46, 0.3, 0.32, STD(look.skirt), 0, 0.62, 0);
  const torso = box(0.44, 0.52, 0.26, shirt, 0, 0.9, 0);
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-0.29, 1.12, 0); armR.position.set(0.29, 1.12, 0); g.add(armL, armR);
  const am = (grp) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.28, 0.15), shirt); s.position.y = -0.12; grp.add(s); const a = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.12), skin); a.position.y = -0.38; a.castShadow = true; grp.add(a); };
  am(armL); am(armR);
  const head = new THREE.Group(); head.position.y = 1.38; g.add(head);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.34), skin); hd.castShadow = true; head.add(hd);
  const hb = (w, h, d, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hair); b.position.set(x, y, z); head.add(b); };
  hb(0.4, 0.13, 0.38, 0, 0.18, -0.01); hb(0.4, 0.3, 0.08, 0, 0.04, -0.17); hb(0.06, 0.2, 0.3, -0.19, 0.06, -0.02); hb(0.06, 0.2, 0.3, 0.19, 0.06, -0.02);
  if (look.style === "long") { hb(0.42, 0.55, 0.1, 0, -0.15, -0.19); hb(0.07, 0.45, 0.2, -0.2, -0.1, -0.06); hb(0.07, 0.45, 0.2, 0.2, -0.1, -0.06); }
  if (look.style === "bun") { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), hair); bn.position.set(0, 0.22, -0.16); head.add(bn); }
  if (look.cap) { const cp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.4), STD(look.cap)); cp.position.set(0, 0.24, 0); head.add(cp); const br = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.18), STD(look.cap)); br.position.set(0, 0.2, 0.26); head.add(br); }
  const eyeM = STD("#0a0a10", { roughness: 0.3 });
  [-0.08, 0.08].forEach(x => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.02), eyeM); e.position.set(x, 0.0, 0.175); head.add(e); });
  if (look.glasses) { const gm = STD("#222", { metalness: 0.6 }); const gl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.02), gm); gl.position.set(0, 0.02, 0.18); head.add(gl); }
  g.userData = { legL, legR, armL, armR, head, torso, walk: 0 };
  return g;
}
function animPerson(g, moving, dt) {
  const u = g.userData; u.walk += dt * (moving ? 10 : 0);
  const s = moving ? Math.sin(u.walk) * 0.6 : u.legL.rotation.x * 0.8;
  u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * 0.8; u.armR.rotation.x = s * 0.8;
}

// ---------- creatures ----------
function eyeColor(sp) { const a = sp.art; if (a.eye && a.eye !== "#1a1a2e" && a.eye !== "#ffffff") return a.eye; return { araw: "#ffb020", buwan: "#20e8ff", bituin: "#ff3df0", malaya: "#ffffff" }[sp.attr]; }
function buildCreature(spId) {
  const sp = SPECIES[spId], a = sp.art, root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const c1 = new THREE.Color(a.c1).multiplyScalar(0.55), c2 = new THREE.Color(a.c2);
  const body = new THREE.MeshStandardMaterial({ color: c1, roughness: 0.45, metalness: 0.35 });
  const dark = new THREE.MeshStandardMaterial({ color: c1.clone().multiplyScalar(0.45), roughness: 0.4, metalness: 0.5 });
  const accent = new THREE.MeshStandardMaterial({ color: c2.clone().multiplyScalar(0.3), emissive: c2, emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.3 });
  const ec = eyeColor(sp), eyeM = EMI(ec, 3.2);
  const vein = EMI(a.gising ? "#ff2ad8" : ELEM[sp.el].color, 1.4);
  const add = (geo, m, x, y, z, sx, sy, sz, rx, ry, rz, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (sx != null) o.scale.set(sx, sy, sz); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; (parent || g).add(o); return o; };
  const sph = (r) => new THREE.SphereGeometry(r, 18, 14);
  const cone = (r, h, s) => new THREE.ConeGeometry(r, h, s || 6);
  const boxg = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const eyes = (x, y, z, sep, parent, size) => { size = size || 1; [-1, 1].forEach(s => { const e = add(boxg(0.13 * size, 0.045 * size, 0.04), eyeM, x + s * sep, y, z, 1, 1, 1, 0, 0, -s * 0.35, parent); }); };
  let head = { x: 0, y: 1, z: 0.3 }, wingsAt = { y: 0.9, z: -0.1 }, tailAt = { y: 0.6, z: -0.6 };
  const ud = { wings: [], tail: null, bob: 0.05, parts: g };
  switch (a.body) {
    case "blob": {
      add(sph(0.42), body, 0, 0.45, 0, 1, 0.95, 1);
      add(sph(0.3), accent, 0, 0.36, 0.14, 1, 0.8, 0.8);
      for (let i = 0; i < 5; i++) add(cone(0.08, 0.28, 4), dark, Math.cos(i * 1.25) * 0.24, 0.78, Math.sin(i * 1.25) * 0.24 - 0.05, 1, 1, 1, Math.sin(i * 1.25) * -0.5, 0, Math.cos(i * 1.25) * 0.5);
      eyes(0, 0.55, 0.38, 0.13);
      add(cone(0.03, 0.08, 3), STD("#eee"), -0.06, 0.4, 0.4, 1, 1, 1, Math.PI, 0, 0); add(cone(0.03, 0.08, 3), STD("#eee"), 0.06, 0.4, 0.4, 1, 1, 1, Math.PI, 0, 0);
      head = { x: 0, y: 0.75, z: 0.1 }; tailAt = { y: 0.4, z: -0.35 }; wingsAt = { y: 0.55, z: -0.2 }; break;
    }
    case "quad": {
      add(sph(0.5), body, 0, 0.75, -0.05, 0.8, 0.62, 1.25);
      add(boxg(0.5, 0.14, 0.9), accent, 0, 0.55, -0.05, 1, 1, 1);
      [[-0.25, 0.32], [0.25, 0.32], [-0.25, -0.45], [0.25, -0.45]].forEach(([x, z]) => { add(boxg(0.14, 0.55, 0.16), dark, x, 0.3, z, 1, 1, 1, 0, 0, x > 0 ? -0.08 : 0.08); for (let k = -1; k <= 1; k++) add(cone(0.025, 0.12, 3), STD("#ddd"), x + k * 0.05, 0.03, z + 0.1, 1, 1, 1, Math.PI / 2, 0, 0); });
      const hd = new THREE.Group(); hd.position.set(0, 1.0, 0.62); g.add(hd);
      add(boxg(0.42, 0.34, 0.42), body, 0, 0, 0, 1, 1, 1, 0, 0, 0, hd);
      add(boxg(0.3, 0.18, 0.34), dark, 0, -0.08, 0.3, 1, 1, 1, 0, 0, 0, hd);
      for (let k = -2; k <= 2; k++) add(cone(0.025, 0.09, 3), STD("#eee"), k * 0.05, -0.19, 0.42, 1, 1, 1, Math.PI, 0, 0, hd);
      eyes(0, 0.06, 0.22, 0.11, hd);
      head = { x: 0, y: 1.2, z: 0.6 }; tailAt = { y: 0.85, z: -0.68 }; wingsAt = { y: 1.0, z: -0.1 }; break;
    }
    case "biped": {
      [-0.17, 0.17].forEach(x => { add(boxg(0.18, 0.5, 0.22), dark, x, 0.25, 0); add(boxg(0.22, 0.08, 0.32), dark, x, 0.03, 0.06); });
      add(sph(0.36), body, 0, 0.82, 0, 1, 1.15, 0.85);
      add(boxg(0.36, 0.42, 0.1), accent, 0, 0.8, 0.27, 1, 1, 1, 0.1, 0, 0);
      [-1, 1].forEach(s => { add(boxg(0.13, 0.48, 0.14), body, s * 0.42, 0.85, 0.05, 1, 1, 1, 0.3, 0, s * 0.3); for (let k = -1; k <= 1; k++) add(cone(0.025, 0.13, 3), STD("#ddd"), s * 0.5 + k * 0.035, 0.58, 0.18, 1, 1, 1, Math.PI * 0.85, 0, 0); });
      const hd = new THREE.Group(); hd.position.set(0, 1.42, 0.05); g.add(hd);
      add(boxg(0.4, 0.34, 0.4), body, 0, 0, 0, 1, 1, 1, 0, 0, 0, hd); add(boxg(0.32, 0.16, 0.26), dark, 0, -0.08, 0.26, 1, 1, 1, 0, 0, 0, hd);
      for (let k = -2; k <= 2; k++) add(cone(0.025, 0.09, 3), STD("#eee"), k * 0.055, -0.17, 0.36, 1, 1, 1, Math.PI, 0, 0, hd);
      eyes(0, 0.05, 0.21, 0.1, hd);
      head = { x: 0, y: 1.62, z: 0.05 }; tailAt = { y: 0.55, z: -0.3 }; wingsAt = { y: 1.0, z: -0.25 }; break;
    }
    case "bird": {
      add(sph(0.38), body, 0, 0.9, 0, 0.85, 0.9, 1.2);
      add(sph(0.26), accent, 0, 0.82, 0.18, 0.8, 0.9, 0.7);
      const hd = new THREE.Group(); hd.position.set(0, 1.32, 0.3); g.add(hd);
      add(sph(0.2), body, 0, 0, 0, 1, 1, 1, 0, 0, 0, hd); add(cone(0.08, 0.3, 4), STD("#c9a24a", { metalness: 0.6, roughness: 0.3 }), 0, -0.05, 0.28, 1, 1, 1, Math.PI / 2, 0, 0, hd);
      eyes(0, 0.04, 0.16, 0.09, hd, 0.9);
      [-0.12, 0.12].forEach(x => add(cone(0.03, 0.45, 4), STD("#8a6a30"), x, 0.35, 0.05, 1, 1, 1, Math.PI, 0, 0));
      for (let k = -1; k <= 1; k++) add(boxg(0.1, 0.04, 0.5), dark, k * 0.1, 0.8, -0.55, 1, 1, 1, 0.4, k * 0.25, 0);
      ["L", "R"].forEach((_, i) => { const s = i ? 1 : -1; const wg = new THREE.Group(); wg.position.set(s * 0.25, 1.0, 0); g.add(wg); for (let k = 0; k < 4; k++) add(boxg(0.75 - k * 0.12, 0.03, 0.2), k % 2 ? dark : body, s * (0.35 - k * 0.02), -k * 0.04, -0.08 - k * 0.12, 1, 1, 1, 0, s * 0.15 * k, 0, wg); add(boxg(0.6, 0.02, 0.04), vein, s * 0.3, 0.02, 0.02, 1, 1, 1, 0, 0, 0, wg); ud.wings.push([wg, s]); });
      head = { x: 0, y: 1.5, z: 0.3 }; tailAt = { y: 0.8, z: -0.5 }; wingsAt = null; break;
    }
    case "serpent": {
      const pts = [[0, 0.15, -1], [0.5, 0.2, -0.6], [0.4, 0.4, 0.1], [-0.3, 0.7, 0.3], [-0.2, 1.1, -0.1], [0.15, 1.45, 0.15]].map(p => new THREE.Vector3(...p));
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.2, 10, false), body); tube.castShadow = true; g.add(tube);
      for (let i = 1; i < 16; i++) { const p = curve.getPoint(i / 16), t = curve.getTangent(i / 16); const sc = add(cone(0.06, 0.2, 4), accent, p.x, p.y + 0.2, p.z, 1, 1, 1); sc.lookAt(p.x - t.z, p.y + 1, p.z + t.x); }
      const hd = new THREE.Group(); hd.position.set(0.2, 1.55, 0.3); g.add(hd);
      add(boxg(0.4, 0.26, 0.55), body, 0, 0, 0, 1, 1, 1, 0, 0, 0, hd); add(boxg(0.34, 0.08, 0.4), dark, 0, -0.16, 0.1, 1, 1, 1, 0.2, 0, 0, hd);
      for (let k = -2; k <= 2; k++) add(cone(0.025, 0.1, 3), STD("#eee"), k * 0.06, -0.13, 0.27, 1, 1, 1, Math.PI, 0, 0, hd);
      eyes(0, 0.08, 0.26, 0.12, hd);
      head = { x: 0.2, y: 1.72, z: 0.25 }; tailAt = null; wingsAt = { y: 1.0, z: 0 }; ud.bob = 0.08; break;
    }
    case "golem": {
      [-0.22, 0.22].forEach(x => add(boxg(0.3, 0.55, 0.34), dark, x, 0.28, 0));
      add(boxg(0.9, 0.75, 0.6), body, 0, 0.95, 0); add(boxg(0.6, 0.4, 0.62), dark, 0, 0.62, 0);
      add(sph(0.14), EMI(ELEM[sp.el].color, 2.5), 0, 1.0, 0.31, 1, 1, 0.5);
      [-1, 1].forEach(s => { add(boxg(0.3, 0.75, 0.32), body, s * 0.62, 0.85, 0.05, 1, 1, 1, 0, 0, s * 0.1); add(boxg(0.36, 0.26, 0.38), dark, s * 0.66, 0.42, 0.08); });
      const hd = new THREE.Group(); hd.position.set(0, 1.52, 0.05); g.add(hd);
      add(boxg(0.46, 0.36, 0.42), body, 0, 0, 0, 1, 1, 1, 0, 0, 0, hd); add(boxg(0.36, 0.06, 0.04), eyeM, 0, 0.02, 0.22, 1, 1, 1, 0, 0, 0, hd);
      head = { x: 0, y: 1.72, z: 0.05 }; tailAt = null; wingsAt = { y: 1.1, z: -0.3 }; ud.bob = 0.02; break;
    }
    case "knight": {
      [-0.15, 0.15].forEach(x => { add(boxg(0.18, 0.62, 0.22), dark, x, 0.31, 0); add(boxg(0.22, 0.16, 0.26), body, x, 0.5, 0.04); });
      add(boxg(0.56, 0.62, 0.36), body, 0, 0.98, 0); add(boxg(0.4, 0.3, 0.06), accent, 0, 1.0, 0.19);
      [-1, 1].forEach(s => { add(sph(0.16), body, s * 0.38, 1.25, 0, 1.2, 0.8, 1.2); add(boxg(0.14, 0.55, 0.16), dark, s * 0.38, 0.88, 0.02); });
      const hd = new THREE.Group(); hd.position.set(0, 1.5, 0.02); g.add(hd);
      add(boxg(0.38, 0.4, 0.38), body, 0, 0, 0, 1, 1, 1, 0, 0, 0, hd); add(cone(0.06, 0.3, 4), dark, 0, 0.32, 0, 1, 1, 1, 0, 0, 0, hd);
      add(boxg(0.3, 0.05, 0.03), eyeM, 0, 0.02, 0.2, 1, 1, 1, 0, 0, 0, hd);
      head = { x: 0, y: 1.72, z: 0.02 }; tailAt = null; wingsAt = { y: 1.15, z: -0.22 }; ud.bob = 0.03; break;
    }
    case "beetle": {
      add(sph(0.5), body, 0, 0.6, -0.05, 1, 0.65, 1.2); add(boxg(0.03, 0.3, 1.1), vein, 0, 0.92, -0.05, 1, 1, 1, 0, 0, 0);
      [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) add(boxg(0.4, 0.06, 0.06), dark, s * 0.5, 0.35, 0.3 - k * 0.3, 1, 1, 1, 0, 0, -s * 0.6); });
      const hd = new THREE.Group(); hd.position.set(0, 0.62, 0.6); g.add(hd);
      add(sph(0.22), dark, 0, 0, 0, 1, 0.85, 1, 0, 0, 0, hd);
      [-1, 1].forEach(s => add(cone(0.04, 0.3, 4), STD("#ddd", { metalness: 0.5 }), s * 0.1, -0.05, 0.25, 1, 1, 1, Math.PI / 2, 0, -s * 0.5, hd));
      eyes(0, 0.06, 0.18, 0.1, hd);
      head = { x: 0, y: 0.82, z: 0.6 }; tailAt = null; wingsAt = { y: 0.95, z: -0.1 }; break;
    }
    case "orb": {
      add(sph(0.5), body, 0, 1.0, 0); add(sph(0.52), new THREE.MeshStandardMaterial({ color: c2, transparent: true, opacity: 0.12, emissive: c2, emissiveIntensity: 0.3 }), 0, 1.0, 0);
      add(sph(0.18), EMI("#ffffff", 0.6), 0, 1.02, 0.36, 1, 0.5, 0.5); add(sph(0.1), eyeM, 0, 1.02, 0.44, 1, 0.45, 0.5);
      for (let i = 0; i < 6; i++) { const t = add(cone(0.05, 0.55, 4), dark, Math.cos(i) * 0.3, 0.45, Math.sin(i) * 0.3, 1, 1, 1, Math.PI + Math.sin(i) * 0.3, 0, Math.cos(i) * 0.3); }
      head = { x: 0, y: 1.5, z: 0 }; tailAt = null; wingsAt = { y: 1.0, z: -0.3 }; ud.bob = 0.1; break;
    }
  }
  // features
  const F = a.feats || [];
  const H = head;
  if (F.includes("horns")) [-1, 1].forEach(s => add(cone(0.06, 0.42, 5), STD("#d8d0c0", { metalness: 0.3 }), H.x + s * 0.15, H.y + 0.1, H.z - 0.05, 1, 1, 1, -0.5, 0, -s * 0.5));
  if (F.includes("horn1")) add(cone(0.07, 0.5, 5), STD("#d8d0c0", { metalness: 0.4 }), H.x, H.y + 0.12, H.z + 0.1, 1, 1, 1, 0.5, 0, 0);
  if (F.includes("ears")) [-1, 1].forEach(s => add(cone(0.08, 0.3, 4), body, H.x + s * 0.15, H.y + 0.08, H.z - 0.05, 1, 1, 1, -0.2, 0, -s * 0.25));
  if (F.includes("crest") || F.includes("leaf")) for (let k = 0; k < 3; k++) add(cone(0.07, 0.35 - k * 0.06, 4), F.includes("crest") ? EMI("#ff6a1a", 2.2) : EMI("#3ad86a", 1.2), H.x, H.y + 0.08, H.z - 0.08 - k * 0.12, 1, 1, 1, -0.6 - k * 0.2, 0, 0);
  if (F.includes("halo")) { const h = add(new THREE.TorusGeometry(0.28, 0.025, 8, 32), EMI("#ffd84a", 2.5), H.x, H.y + 0.35, H.z, 1, 1, 1, Math.PI / 2, 0, 0); ud.halo = h; }
  if (F.includes("crown")) for (let k = 0; k < 5; k++) add(cone(0.04, 0.18, 4), STD("#d4a520", { metalness: 0.8, roughness: 0.2 }), H.x + Math.cos(k * 1.256) * 0.16, H.y + 0.2, H.z + Math.sin(k * 1.256) * 0.16);
  if (F.includes("spikes")) for (let k = 0; k < 5; k++) add(cone(0.07, 0.3, 4), accent, 0, (tailAt ? tailAt.y : 0.8) + 0.3, (wingsAt ? wingsAt.z : 0) + 0.3 - k * 0.2, 1, 1, 1, -0.4, 0, 0);
  if (F.includes("fin")) add(cone(0.15, 0.45, 3), accent, 0, (wingsAt ? wingsAt.y : 1) + 0.25, (wingsAt ? wingsAt.z : 0), 1, 1, 0.3, -0.4, 0, 0);
  if (F.includes("tail") && tailAt) { const tg = new THREE.Group(); tg.position.set(0, tailAt.y, tailAt.z); g.add(tg); for (let k = 0; k < 4; k++) add(cone(0.12 - k * 0.025, 0.3, 5), k === 3 ? accent : body, 0, k * 0.05, -k * 0.22, 1, 1, 1, -Math.PI / 2 + 0.3, 0, 0, tg); ud.tail = tg; }
  if (F.includes("wings") && wingsAt) ["L", "R"].forEach((_, i) => { const s = i ? 1 : -1; const wg = new THREE.Group(); wg.position.set(s * 0.25, wingsAt.y, wingsAt.z); g.add(wg); add(boxg(0.9, 0.03, 0.45), new THREE.MeshStandardMaterial({ color: c2.clone().multiplyScalar(0.25), emissive: c2, emissiveIntensity: 0.25, transparent: true, opacity: 0.85, side: THREE.DoubleSide }), s * 0.45, 0, -0.1, 1, 1, 1, 0, 0, s * 0.35, wg); add(boxg(0.9, 0.04, 0.04), vein, s * 0.45, 0.02, 0.12, 1, 1, 1, 0, 0, s * 0.35, wg); ud.wings.push([wg, s]); });
  if (F.includes("shield")) add(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 6), STD(a.c2, { metalness: 0.7, roughness: 0.3 }), -0.5, 0.9, 0.25, 1, 1, 1, Math.PI / 2, 0, 0.2);
  if (F.includes("spear")) { add(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 6), STD("#333", { metalness: 0.7 }), 0.55, 0.95, 0.15, 1, 1, 1, 0.1, 0, 0); add(cone(0.07, 0.35, 4), EMI(ELEM[sp.el].color, 2), 0.55, 1.95, 0.25, 1, 1, 1, 0.1, 0, 0); }
  if (F.includes("cape")) add(boxg(0.7, 1.1, 0.04), STD("#5a0f1a", { side: THREE.DoubleSide }), 0, 0.75, -0.25, 1, 1, 1, 0.12, 0, 0);
  if (F.includes("rings")) { const r = add(new THREE.TorusGeometry(0.85, 0.02, 6, 48), EMI(a.c2, 1.8), 0, 1.0, 0, 1, 1, 1, Math.PI / 2 - 0.3, 0, 0.2); ud.ring = r; }
  if (F.includes("bolt")) add(cone(0.05, 0.4, 3), EMI("#ffe44a", 3), H.x + 0.25, H.y + 0.15, H.z, 1, 1, 1, 0, 0, -0.6);
  if (F.includes("cloud")) for (let k = 0; k < 4; k++) add(sph(0.16), new THREE.MeshStandardMaterial({ color: C("#9aa8c0"), transparent: true, opacity: 0.55, roughness: 1 }), Math.cos(k * 1.6) * 0.5, 1.25 + (k % 2) * 0.15, Math.sin(k * 1.6) * 0.4 - 0.1);
  if (F.includes("roots")) for (let k = 0; k < 5; k++) add(cone(0.05, 0.5, 4), dark, Math.cos(k * 1.3) * 0.4, 0.1, Math.sin(k * 1.3) * 0.4, 1, 1, 1, Math.PI / 2, k * 1.3, 0);
  if (F.includes("mask")) add(boxg(0.42, 0.08, 0.05), STD("#050505", { metalness: 0.8, roughness: 0.2 }), H.x, H.y - 0.12, H.z + 0.22);
  if (F.includes("shell")) add(sph(0.45), STD(a.c2, { roughness: 0.2, metalness: 0.4 }), 0, 0.68, -0.1, 1, 0.6, 1.1);
  if (F.includes("drop") || F.includes("fluff")) add(sph(0.12), EMI(a.c2, 0.8), 0, 0.95, 0, 1, 1.4, 1);
  if (F.includes("stripes")) for (let k = 0; k < 4; k++) add(boxg(0.82, 0.04, 0.05), STD("#0a0505"), 0, 0.98, 0.3 - k * 0.22);
  // data veins (glowing lines)
  for (let k = 0; k < 3; k++) add(boxg(0.02, 0.02, 0.35), vein, (k - 1) * 0.12, 0.5 + k * 0.12, 0.25, 1, 1, 1, 0.4, 0, 0);
  if (F.includes("glitch")) { ud.glitch = []; for (let k = 0; k < 8; k++) { const q = add(boxg(0.08 + Math.random() * 0.15, 0.03, 0.03), EMI(k % 2 ? "#ff2a8a" : "#2affe8", 2.5), (Math.random() - 0.5) * 1.2, 0.3 + Math.random() * 1.3, (Math.random() - 0.5) * 0.8); ud.glitch.push(q); } }
  if (F.includes("aura") || a.gising) { const l = new THREE.PointLight(a.gising ? 0xff2ad8 : C(ELEM[sp.el].color).getHex(), 1.2, 3); l.position.set(0, 1, 0.5); g.add(l); ud.aura = l; }
  const sc = [0, 0.75, 0.88, 1.0, 1.2, 1.4][sp.stage] * (sp.boss ? 1.3 : 1);
  root.scale.setScalar(sc);
  root.userData = ud; ud.t = Math.random() * 10;
  return root;
}
function animCreature(o, dt) {
  const u = o.userData; u.t += dt;
  u.parts.position.y = Math.sin(u.t * 2.2) * u.bob;
  u.parts.scale.y = 1 + Math.sin(u.t * 2.2) * 0.015;
  for (const [w, s] of u.wings) w.rotation.z = s * (Math.sin(u.t * 6) * 0.35 + 0.1);
  if (u.tail) u.tail.rotation.y = Math.sin(u.t * 2) * 0.3;
  if (u.halo) u.halo.rotation.z += dt;
  if (u.ring) u.ring.rotation.z += dt * 0.6;
  if (u.glitch) for (const q of u.glitch) q.visible = Math.random() > 0.15;
}

// ---------- portraits (3D -> image, used everywhere in the UI) ----------
function portraitInit() {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.setClearColor(0x000000, 0);
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0x8899cc, 0x110a18, 0.9));
  const k = new THREE.DirectionalLight(0xffffff, 1.4); k.position.set(2, 3, 4); sc.add(k);
  const rim = new THREE.DirectionalLight(0x44ccff, 1.2); rim.position.set(-3, 2, -3); sc.add(rim);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  R3.portraitR = { r, sc, cam, cv };
}
function portrait(spId) {
  if (R3.portraitCache[spId]) return R3.portraitCache[spId];
  const P = R3.portraitR; if (!P) return "";
  const o = buildCreature(spId); o.rotation.y = 0.55; o.userData.parts.position.y = 0;
  P.sc.add(o);
  const box = new THREE.Box3().setFromObject(o), size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
  const d = Math.max(size.y, size.x * 0.9, size.z * 0.7) * 1.9 + 0.4;
  P.cam.position.set(ctr.x + d * 0.25, ctr.y + d * 0.18, ctr.z + d); P.cam.lookAt(ctr);
  P.r.render(P.sc, P.cam);
  const url = P.cv.toDataURL("image/png");
  P.sc.remove(o); o.traverse(x => { if (x.geometry) x.geometry.dispose(); });
  return (R3.portraitCache[spId] = url);
}
function personPortrait(look) {
  const P = R3.portraitR; const o = buildPerson(look); o.rotation.y = 0.35; P.sc.add(o);
  P.cam.position.set(0.6, 1.3, 3.4); P.cam.lookAt(0, 0.85, 0); P.r.render(P.sc, P.cam);
  const url = P.cv.toDataURL("image/png"); P.sc.remove(o); return url;
}

// ---------- world scene build ----------
const FLOOR_OF = { ".": "dirt", ",": "grass", f: "grass", T: "grass", S: "grass", "=": "asphalt", _: "sidewalk", j: "asphalt", L: "sidewalk", w: "wood", r: "wood", B: "wood", t: "wood", b: "wood", c: "dirt", k: "dirt", F: "sidewalk", d: "dfloor", "*": "dfloor", C: "dfloor", o: "dfloor", g: "gfloor", X: "dfloor", Q: "wood", P: "wood", I: "wood", "~": "dirt" };
function floorMat(key, grey) {
  return mat("floor_" + key + (grey ? "_g" : ""), () => {
    if (key === "dfloor") return grey ? new THREE.MeshStandardMaterial({ map: tex("gfloor"), roughness: 0.9 }) : new THREE.MeshStandardMaterial({ map: tex("dfloor"), emissiveMap: tex("dfloorE"), emissive: C("#ffffff"), emissiveIntensity: 0.7, roughness: 0.35, metalness: 0.5 });
    const m = new THREE.MeshStandardMaterial({ map: tex(key === "asphalt" ? "asphalt" : key), roughness: key === "asphalt" ? 0.55 : 0.9, metalness: key === "asphalt" ? 0.15 : 0 });
    return m;
  });
}
function buildMapScene(m) {
  const sc = R3.scene;
  if (R3.mapGroup) { sc.remove(R3.mapGroup); R3.mapGroup.traverse(o => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); }
  while (sc.children.length) sc.remove(sc.children[0]);
  const G3 = new THREE.Group(); R3.mapGroup = G3; sc.add(G3);
  R3.anims = []; R3.npcObjs = {};
  const dig = m.dig, grey = m.grey, indoor = m.indoor;
  // lighting & atmosphere
  if (dig) {
    sc.background = C(grey ? "#08080b" : "#02030a"); sc.fog = new THREE.FogExp2(grey ? 0x0a0a0e : 0x030512, 0.06);
    sc.add(new THREE.HemisphereLight(grey ? 0x555566 : 0x3a5aa0, 0x080410, 0.55));
    const d = new THREE.DirectionalLight(grey ? 0x777788 : 0x7a5aff, 0.5); d.position.set(5, 10, 4); sc.add(d);
  } else if (indoor) {
    sc.background = C("#050507"); sc.fog = null;
    sc.add(new THREE.HemisphereLight(0xffd8a8, 0x1a1008, 0.45));
    const p = new THREE.PointLight(0xffb060, 1.3, 14, 1.6); p.position.set(m.w / 2, 3.2, m.h / 2); p.castShadow = true; sc.add(p);
    const p2 = new THREE.PointLight(0x6a8aff, 0.5, 10); p2.position.set(m.w - 2, 2.5, 1.5); sc.add(p2);
  } else {
    sc.background = C("#070a14"); sc.fog = new THREE.FogExp2(0x0a0e1c, 0.045);
    sc.add(new THREE.HemisphereLight(0x4a5a8a, 0x0a0806, 0.5));
    const moon = new THREE.DirectionalLight(0x8aa0ff, 0.55); moon.position.set(-8, 14, 6); moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024); const s = moon.shadow.camera; s.left = -20; s.right = 20; s.top = 20; s.bottom = -20; s.far = 50;
    moon.target.position.set(m.w / 2, 0, m.h / 2); sc.add(moon, moon.target); moon.position.set(m.w / 2 - 8, 14, m.h / 2 + 6);
  }
  // floors (instanced per material)
  const groups = {};
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    let ch = m.g[y][x];
    let key = FLOOR_OF[ch] || (/[0-9]/.test(ch) ? (dig ? "dfloor" : indoor ? "wood" : "sidewalk") : "dirt");
    if (ch === "=" && y % 2 === 0 && !indoor) key = "roadline";
    (groups[key] = groups[key] || []).push([x, y]);
  }
  const fg = new THREE.BoxGeometry(1, 0.1, 1); fg.userData = {};
  for (const key in groups) {
    const mm = key === "roadline" ? mat("roadline", () => new THREE.MeshStandardMaterial({ map: tex("roadline"), roughness: 0.55, metalness: 0.15 })) : floorMat(key, grey);
    const im = new THREE.InstancedMesh(fg, mm, groups[key].length); im.receiveShadow = true;
    const M = new THREE.Matrix4();
    groups[key].forEach(([x, y], i) => { M.makeTranslation(x, -0.05, y); im.setMatrixAt(i, M); });
    G3.add(im);
  }
  // objects
  const addM = (geo, mt, x, y, z, rx, ry) => { const o = new THREE.Mesh(geo, mt); o.position.set(x, y, z); if (rx) o.rotation.x = rx; if (ry) o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; G3.add(o); return o; };
  const wallH = indoor ? 1.5 : 2.6;
  const mBrick = mat("brick", () => new THREE.MeshStandardMaterial({ map: tex("brick"), roughness: 0.9 }));
  const mPlaster = mat("plaster", () => new THREE.MeshStandardMaterial({ map: tex("plaster"), roughness: 0.95 }));
  const mRoof = mat("roof", () => new THREE.MeshStandardMaterial({ map: tex("roof"), roughness: 0.8 }));
  const mWin = mat("win", () => new THREE.MeshStandardMaterial({ map: tex("window"), emissiveMap: tex("window"), emissive: C("#ffffff"), emissiveIntensity: 1.1 }));
  const mDW = mat("dwall", () => new THREE.MeshStandardMaterial({ map: tex("dwall"), emissiveMap: tex("dwallE"), emissive: C("#ffffff"), emissiveIntensity: 1.3, roughness: 0.3, metalness: 0.6 }));
  const mDWg = mat("dwallg", () => new THREE.MeshStandardMaterial({ color: C("#1a1a20"), roughness: 0.6 }));
  const mWood = mat("woodm", () => new THREE.MeshStandardMaterial({ map: tex("wood"), roughness: 0.8 }));
  const mDark = mat("darkm", () => STD("#22201e"));
  const leaf = mat("leaf", () => STD("#0f2a14", { roughness: 0.9 })), trunk = mat("trunk", () => STD("#2a1a10"));
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  let lamps = 0;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const ch = m.g[y][x];
    switch (ch) {
      case "#": addM(box(1, wallH, 1), mBrick, x, wallH / 2, y); break;
      case "I": addM(box(1, wallH, 1), mPlaster, x, wallH / 2, y); break;
      case "W": addM(box(1, wallH, 1), mBrick, x, wallH / 2, y); addM(box(0.6, 0.6, 0.05), mWin, x, 1.5, y + 0.51); break;
      case "h": { const top = tileAt(m, x, y - 1) === "h" ? 0 : 1; addM(box(1, wallH + 0.6, 1), mPlaster, x, (wallH + 0.6) / 2, y); addM(box(1.04, 0.18, 1.04), mRoof, x, wallH + 0.68, y); if ((x + y) % 3 === 0) addM(box(0.5, 0.5, 0.05), mWin, x, 1.9, y + 0.51); break; }
      case "T": { addM(new THREE.CylinderGeometry(0.1, 0.16, 1.2, 6), trunk, x, 0.6, y); const f = addM(new THREE.IcosahedronGeometry(0.75, 0), leaf, x, 1.6, y); f.scale.set(1, 1.2, 1); addM(new THREE.IcosahedronGeometry(0.5, 0), leaf, x + 0.1, 2.3, y); break; }
      case "~": { const w = addM(new THREE.PlaneGeometry(1, 1), mat("water", () => new THREE.MeshStandardMaterial({ color: C("#0a2a4a"), emissive: C("#0a4a8a"), emissiveIntensity: 0.4, roughness: 0.1, metalness: 0.8 })), x, 0.02, y, -Math.PI / 2); break; }
      case "f": for (let i = 0; i < 3; i++) addM(new THREE.SphereGeometry(0.05, 6, 4), EMI(["#ff4a7a", "#ffd84a", "#c4a0ff"][i], 1.2), x + (hash(x, i) - 0.5) * 0.7, 0.1, y + (hash(i, y) - 0.5) * 0.7); break;
      case "L": { addM(new THREE.CylinderGeometry(0.05, 0.07, 2.4, 6), mDark, x, 1.2, y); addM(box(0.3, 0.12, 0.3), EMI("#ffcf7a", 3), x, 2.4, y); if (lamps++ < 4) { const l = new THREE.PointLight(0xffb060, 1.4, 7, 1.8); l.position.set(x, 2.2, y); G3.add(l); } break; }
      case "c": addM(box(1, 0.9, 0.8), mWood, x, 0.45, y); break;
      case "t": addM(box(0.9, 0.7, 0.8), mWood, x, 0.35, y); break;
      case "b": { addM(box(0.9, 1.4, 0.5), mWood, x, 0.7, y - 0.2); for (let i = 0; i < 3; i++) addM(box(0.7, 0.25, 0.1), STD(["#5a1a1a", "#1a2a5a", "#1a4a2a"][(x + i) % 3]), x, 0.35 + i * 0.4, y + 0.06); break; }
      case "B": addM(box(0.9, 0.45, 0.95), STD("#2a3a6a"), x, 0.22, y); addM(box(0.7, 0.12, 0.3), STD("#ccc"), x, 0.5, y - 0.3); break;
      case "r": addM(new THREE.PlaneGeometry(0.95, 0.95), STD("#5a1018"), x, 0.012, y, -Math.PI / 2); break;
      case "P": { addM(box(0.8, 0.8, 0.5), mDark, x, 0.4, y); const s = addM(box(0.7, 0.5, 0.05), new THREE.MeshStandardMaterial({ map: tex("screen"), emissiveMap: tex("screen"), emissive: C("#ffffff"), emissiveIntensity: 1.6 }), x, 1.1, y + 0.1); s.rotation.x = -0.2; const l = new THREE.PointLight(0x1ad8ff, 0.8, 3.5); l.position.set(x, 1.2, y + 0.8); G3.add(l); break; }
      case "S": addM(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), mDark, x, 0.6, y); addM(box(0.8, 0.45, 0.06), mWood, x, 1.2, y); break;
      case "Q": addM(box(0.95, 1.2, 0.1), mWood, x, 1.0, y - 0.3); for (let i = 0; i < 3; i++) addM(box(0.2, 0.22, 0.02), STD(["#d8c8a0", "#c8d8e0", "#e0c8c8"][i]), x - 0.28 + i * 0.28, 1.05, y - 0.24); break;
      case "k": addM(box(1, 0.8, 0.8), mWood, x, 0.4, y); addM(box(1.1, 0.06, 1.1), STD(["#6a1a20", "#1a2a6a", "#6a5a1a"][x % 3]), x, 1.8, y); addM(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 4), mDark, x - 0.45, 0.9, y + 0.4); for (let i = 0; i < 3; i++) addM(new THREE.SphereGeometry(0.09, 6, 5), STD(["#c87a1a", "#3a8a2a", "#a8201a"][i]), x - 0.25 + i * 0.25, 0.88, y); break;
      case "F": addM(new THREE.CylinderGeometry(0.9, 1.0, 0.4, 16), STD("#3a3a42"), x + 0.5, 0.2, y + 0.5).userData.shared = true; break;
      case "X": addM(box(1, 2.2, 1), grey ? mDWg : mDW, x, 1.1, y); break;
      case "C": case "o": { const op = ch === "o"; addM(box(0.6, 0.4, 0.45), STD("#1a0a30", { metalness: 0.6, roughness: 0.3 }), x, 0.2, y); addM(box(0.62, 0.06, 0.47), EMI(op ? "#333" : "#b06aff", 2), x, 0.42, y); if (!op) { const l = new THREE.PointLight(0xb06aff, 0.7, 2.5); l.position.set(x, 0.8, y); G3.add(l); } break; }
      case "*": { if (grey) break; const bm = mat("blade", () => EMI("#1ad8ff", 1.6)); for (let i = 0; i < 5; i++) { const b = addM(new THREE.ConeGeometry(0.03, 0.35 + hash(x + i, y) * 0.3, 3), bm, x + (hash(x, y + i) - 0.5) * 0.8, 0.2, y + (hash(x + i, y) - 0.5) * 0.8); b.castShadow = false; R3.anims.push({ o: b, t: "sway", p: x + y + i }); } break; }
      default:
        if (/[0-9]/.test(ch)) {
          if (dig) { const ring = addM(new THREE.TorusGeometry(0.42, 0.05, 8, 32), EMI("#ff2ad8", 2.4), x, 0.7, y); R3.anims.push({ o: ring, t: "spin" }); const r2 = addM(new THREE.TorusGeometry(0.3, 0.03, 8, 32), EMI("#1ad8ff", 2.4), x, 0.7, y); R3.anims.push({ o: r2, t: "spin2" }); const l = new THREE.PointLight(0xff2ad8, 1, 4); l.position.set(x, 0.8, y); G3.add(l); }
          else if (indoor) { addM(box(0.9, 0.04, 0.6), STD("#3a1a10"), x, 0.03, y); }
          else { const above = tileAt(m, x, y - 1); if (above === "h" || above === "#" || above === "W") { addM(box(1, wallH, 1), mBrick, x, wallH / 2, y - 0.0001).scale.set(1, 1, 0.001); addM(box(0.7, 1.7, 0.1), STD("#2a160c"), x, 0.85, y - 0.45); addM(box(0.6, 0.15, 0.08), EMI("#ffcf7a", 1.5), x, 1.85, y - 0.4); } else { addM(box(0.15, 1.8, 0.15), mDark, x, 0.9, y); } }
        }
    }
  }
  // characters
  R3.player = buildPerson(S.look); G3.add(R3.player);
  for (const n of m.npcs) {
    let o;
    if (n.diwa) o = buildCreature(n.diwa);
    else if (n.tala) o = buildTala();
    else if (n.cat) o = buildCat();
    else if (n.egg) o = buildEgg(n.egg);
    else o = buildPerson(n.look);
    o.position.set(n.x, 0, n.y); o.rotation.y = dirAngle(n.dir || "down");
    G3.add(o); R3.npcObjs[n.id] = { o, n };
    const mk = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), EMI("#ffcf3a", 2.5)); mk.position.set(n.x, 2.0, n.y); G3.add(mk); R3.npcObjs[n.id].mk = mk;
  }
  R3.follower = null;
  if (dig && S.party.length) { R3.follower = buildCreature(S.mons[S.party[0]].sp); R3.follower.position.set(W.fx - 0.6, 0, W.fy + 0.6); G3.add(R3.follower); R3.followerSp = S.mons[S.party[0]].sp; }
  R3.builtGrey = !!m.grey;
}
function dirAngle(d) { return { down: 0, up: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 }[d] || 0; }
function buildTala() { const g = new THREE.Group(); const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.16 : 0.36, a = i / 10 * Math.PI * 2 - Math.PI / 2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const s = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), new THREE.MeshStandardMaterial({ color: C("#5a4200"), emissive: C("#ffc21a"), emissiveIntensity: 1.6 })); s.rotation.z = Math.PI; s.position.y = 1.2; g.add(s); [-0.08, 0.08].forEach(x => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.03), STD("#000")); e.position.set(x, 1.22, 0.16); g.add(e); }); const l = new THREE.PointLight(0xffc21a, 1, 3); l.position.y = 1.2; g.add(l); g.userData = { tala: true, s }; return g; }
function buildCat() { const g = new THREE.Group(); const m = STD("#c8781a"); const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.22, 0.45), m); b.position.y = 0.25; g.add(b); const h = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.2), m); h.position.set(0, 0.42, 0.25); g.add(h); [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), m); e.position.set(s * 0.07, 0.56, 0.25); g.add(e); const ey = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.02), EMI("#8aff4a", 2)); ey.position.set(s * 0.05, 0.44, 0.36); g.add(ey); }); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4), m); t.position.set(0, 0.4, -0.3); t.rotation.x = -0.6; g.add(t); return g; }
function buildEgg(c) { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 0.3, 8), STD("#111", { metalness: 0.7, roughness: 0.3 })); p.position.y = 0.15; g.add(p); const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.02, 6, 24), EMI(c[1], 2)); r.rotation.x = Math.PI / 2; r.position.y = 0.3; g.add(r); const e = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshStandardMaterial({ color: C(c[0]).multiplyScalar(0.4), emissive: C(c[1]), emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.3 })); e.scale.y = 1.3; e.position.y = 0.72; g.add(e); g.userData = { egg: e }; return g; }

// ---------- per-frame ----------
function r3Frame(dt, t) {
  const m = curMap(); if (!m) return;
  if (R3.builtFor !== W.map || R3.builtGrey !== !!m.grey) { buildMapScene(m); R3.builtFor = W.map; }
  // player
  const p = R3.player; p.position.set(W.fx, 0, W.fy);
  const target = W.ang; let d = target - p.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; p.rotation.y += d * Math.min(1, dt * 14);
  animPerson(p, W.isMoving, dt);
  // npcs
  for (const id in R3.npcObjs) {
    const { o, n, mk } = R3.npcObjs[id];
    const vis = !n.cond || n.cond(); o.visible = vis; mk.visible = vis && !!(n.mark && n.mark());
    if (!vis) continue;
    o.position.set(n.x, 0, n.y);
    if (n._face != null) { let dd = n._face - o.rotation.y; while (dd > Math.PI) dd -= Math.PI * 2; while (dd < -Math.PI) dd += Math.PI * 2; o.rotation.y += dd * Math.min(1, dt * 8); }
    if (o.userData.parts) animCreature(o, dt);
    if (o.userData.tala) { o.userData.s.position.y = 1.2 + Math.sin(t * 2) * 0.1; o.rotation.y += dt; }
    if (o.userData.egg) o.userData.egg.rotation.z = Math.sin(t * 3 + n.x) * 0.08;
    if (mk.visible) { mk.position.y = 2.0 + Math.sin(t * 4) * 0.08; mk.rotation.y += dt * 2; }
  }
  // follower
  if (R3.follower) {
    if (S.party.length && R3.followerSp !== S.mons[S.party[0]].sp) R3.builtFor = null;
    const f = R3.follower, bx = W.fx - Math.sin(W.ang) * 0.9, bz = W.fy - Math.cos(W.ang) * 0.9;
    const dx = bx - f.position.x, dz = bz - f.position.z, dist = Math.hypot(dx, dz);
    if (dist > 0.05) { f.position.x += dx * Math.min(1, dt * 5); f.position.z += dz * Math.min(1, dt * 5); }
    f.rotation.y = Math.atan2(W.fx - f.position.x, W.fy - f.position.z);
    animCreature(f, dt);
  }
  for (const a of R3.anims) {
    if (a.t === "sway") a.o.rotation.z = Math.sin(t * 2 + a.p) * 0.25;
    if (a.t === "spin") a.o.rotation.y += dt * 1.5;
    if (a.t === "spin2") a.o.rotation.x += dt * 2;
  }
  // camera
  const indoor = m.indoor;
  const zf = R3.camera.aspect < 1 ? Math.pow(1 / R3.camera.aspect, 0.85) : 1;
  const off = (indoor ? new THREE.Vector3(0, 5.2, 5.2) : new THREE.Vector3(0, 6.2, 6.6)).multiplyScalar(zf);
  const want = new THREE.Vector3(W.fx, 0, W.fy).add(off), look = new THREE.Vector3(W.fx, 0.8, W.fy - 0.6);
  if (R3.snap) { R3.camPos.copy(want); R3.camLook.copy(look); R3.snap = false; }
  R3.camPos.lerp(want, Math.min(1, dt * 5)); R3.camLook.lerp(look, Math.min(1, dt * 6));
  R3.camera.position.copy(R3.camPos); R3.camera.lookAt(R3.camLook);
  R3.renderPass.scene = R3.scene; R3.renderPass.camera = R3.camera;
  R3.bloom.strength = m.dig ? 1.0 : 0.75; R3.bloom.threshold = 0.82;
  R3.composer.render();
}

function eggPortrait(c) {
  const key = "egg" + c.join(); if (R3.portraitCache[key]) return R3.portraitCache[key];
  const P = R3.portraitR, o = buildEgg(c); P.sc.add(o); P.cam.position.set(0.8, 1.4, 2.6); P.cam.lookAt(0, 0.6, 0); P.r.render(P.sc, P.cam);
  const url = P.cv.toDataURL("image/png"); P.sc.remove(o); return (R3.portraitCache[key] = url);
}
