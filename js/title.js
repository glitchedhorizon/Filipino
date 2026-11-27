// ===================== TITLE SCREEN =====================
// 3:07 a.m. A rooftop in Manila in the rain. A phone lies face-up on the wet concrete,
// its screen full of static. Something without a face flickers through it.
const TT = { on: false, t: 0, state: "intro", sel: 0, items: [], drops: null, splashes: [], flash: 0, nextBolt: 6 };
const SET_DEFAULT = { master: 0.9, music: 0.7, sfx: 0.8, amb: 0.7, textSpeed: "katamtaman", english: "pindot", autoadv: false, quality: "mataas", grain: true, bars: true, flash: !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches), sway: true };
const SET = (() => { try { return Object.assign({}, SET_DEFAULT, JSON.parse(localStorage.getItem("diwa_settings") || "{}")); } catch (e) { return Object.assign({}, SET_DEFAULT); } })();
function saveSettings() { try { localStorage.setItem("diwa_settings", JSON.stringify(SET)); } catch (e) {} }
const rand = (a, b) => a + Math.random() * (b - a);
const $ = s => document.querySelector(s);

// ---------- textures ----------
function concreteTex() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const c = cv.getContext("2d");
  c.fillStyle = "#2a2c30"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = 30 + Math.random() * 30; c.fillStyle = `rgba(${v},${v},${v + 4},${Math.random() * 0.35})`; c.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(10,10,12,${rand(0.2, 0.5)})`; c.lineWidth = rand(0.5, 1.6); c.beginPath(); let x = rand(0, 512), y = rand(0, 512); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rand(-30, 30); y += rand(-30, 30); c.lineTo(x, y); } c.stroke(); }
  c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 3; for (let k = 0; k <= 512; k += 128) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 512); c.moveTo(0, k); c.lineTo(512, k); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
}
function puddleMask() { // roughness map: light = rough dry concrete, dark = glossy puddles
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const c = cv.getContext("2d");
  c.fillStyle = "#9a9a9a"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) { const v = 120 + Math.random() * 90; c.fillStyle = `rgb(${v},${v},${v})`; c.globalAlpha = 0.25; c.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); }
  c.globalAlpha = 1;
  const blob = (x, y, r) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(14,14,14,1)"); g.addColorStop(0.55, "rgba(30,30,30,.9)"); g.addColorStop(1, "rgba(150,150,150,0)"); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, r * rand(0.45, 0.8), rand(0, 3), 0, 7); c.fill(); };
  for (let i = 0; i < 14; i++) blob(rand(0, 512), rand(0, 512), rand(25, 80));
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function windowsTex(seed) {
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128; const c = cv.getContext("2d");
  c.fillStyle = "#000"; c.fillRect(0, 0, 64, 128);
  const cols = 5, rows = 16;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (Math.random() < 0.14) {
    c.fillStyle = Math.random() < 0.75 ? "#ffa44a" : (seed % 2 ? "#cfe8ff" : "#ffd9a0"); c.globalAlpha = rand(0.35, 1);
    c.fillRect(x * 12.8 + 3, y * 8 + 2, 7, 4);
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.magFilter = THREE.NearestFilter; return t;
}
// Phone screen: animated static, a Baybayin flicker, and a faceless figure that appears for a moment
function phoneScreen() {
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256; const c = cv.getContext("2d");
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
  const img = c.createImageData(128, 256);
  t._draw = (time, show) => {
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 120 + (Math.random() < 0.02 ? 120 : 0); d[i] = v * 0.75; d[i + 1] = v * 0.92; d[i + 2] = v; d[i + 3] = 255; }
    c.putImageData(img, 0, 0);
    // rolling band
    const by = (time * 90) % 300 - 30; c.fillStyle = "rgba(200,240,255,.18)"; c.fillRect(0, by, 128, 18);
    if (show === "face") { // a silhouette with no face
      c.fillStyle = "rgba(0,0,0,.92)"; c.beginPath(); c.ellipse(64, 104, 26, 32, 0, 0, 7); c.fill();
      c.beginPath(); c.moveTo(20, 256); c.quadraticCurveTo(24, 150, 64, 142); c.quadraticCurveTo(104, 150, 108, 256); c.fill();
      c.fillStyle = "rgba(255,255,255,.08)"; c.fillRect(38, 96, 52, 2);
    }
    if (show === "word") { c.fillStyle = "rgba(0,0,0,.75)"; c.fillRect(0, 96, 128, 70); c.fillStyle = "#e8f6ff"; c.font = '44px "Baybayin", serif'; c.textAlign = "center"; c.fillText("ᜇᜒᜏ", 64, 145); }
    if (show === "text") { c.fillStyle = "rgba(0,0,0,.8)"; c.fillRect(0, 110, 128, 40); c.fillStyle = "#ff3a52"; c.font = '700 15px "Rajdhani", sans-serif'; c.textAlign = "center"; c.fillText("SINAGNET", 64, 128); c.fillStyle = "#cfd8e6"; c.font = '600 10px "Rajdhani", sans-serif'; c.fillText("WALANG SIGNAL", 64, 142); }
    t.needsUpdate = true;
  };
  return t;
}

// ---------- build ----------
function titleBuild() {
  const cv = $("#cv");
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); r.outputEncoding = THREE.sRGBEncoding;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  TT.renderer = r;
  const sc = TT.scene = new THREE.Scene();
  sc.background = new THREE.Color(0x070a10);
  const cam = TT.cam = new THREE.PerspectiveCamera(42, 1, 0.02, 500);
  // a floor-level shot: the lens sits on the wet concrete beside the phone
  sc.fog = new THREE.FogExp2(0x0b0f17, 0.022);

  // light: cold sky, sodium glow rising from the streets below, the phone's own light
  TT.hemi = new THREE.HemisphereLight(0x4a5a7a, 0x120c0a, 0.75); sc.add(TT.hemi);
  const sodium = new THREE.PointLight(0xff8a3a, 3.0, 40, 2); sodium.position.set(2, -2, -12); sc.add(sodium);
  const moon = new THREE.DirectionalLight(0x8aa6d8, 0.55); moon.position.set(-6, 10, -6); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  const sh = moon.shadow.camera; sh.left = -6; sh.right = 6; sh.top = 6; sh.bottom = -6; sc.add(moon);
  TT.bolt = new THREE.DirectionalLight(0xcfe0ff, 0); TT.bolt.position.set(4, 12, -12); sc.add(TT.bolt);

  // parapet at the edge of the roof, with a rusted rail
  const wct = concreteTex(); wct.repeat.set(12, 1);
  const wallM = new THREE.MeshStandardMaterial({ map: wct, color: 0x50535a, roughness: 0.9 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(24, 0.7, 0.25), wallM); wall.position.set(0, 0.35, -7.5); wall.castShadow = wall.receiveShadow = true; sc.add(wall);
  const rust = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.6, metalness: 0.7 });
  for (let x = -11; x <= 11; x += 1.1) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5), rust); p.position.set(x, 0.95, -7.5); sc.add(p); }
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 24), rust); rail.rotation.z = Math.PI / 2; rail.position.set(0, 1.2, -7.5); sc.add(rail);

  // a laundry line with clothes left out in the rain
  const A = new THREE.Vector3(-4.2, 2.1, -4.4), Bp = new THREE.Vector3(-0.8, 2.05, -7.2);
  sc.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([A, Bp]), new THREE.LineBasicMaterial({ color: 0x444444 })));
  TT.cloth = [];
  [["#5a2222", 0.22, 0.5], ["#22304a", 0.45, 0.62], ["#b8b098", 0.66, 0.45], ["#3a3a3a", 0.84, 0.55]].forEach(([col, k, hgt]) => {
    const p = A.clone().lerp(Bp, k);
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, hgt, 4, 4), new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: 0.95, side: THREE.DoubleSide }));
    cl.position.set(p.x, p.y - hgt / 2 - 0.02, p.z); cl.rotation.y = 0.85; cl.castShadow = true; sc.add(cl); TT.cloth.push(cl);
  });

  // the city far below: dark towers with scattered sodium-lit windows, sunk in fog
  for (let i = 0; i < 80; i++) {
    const w = rand(4, 10), h = rand(25, 75), d = rand(4, 10);
    const x = rand(-90, 90), z = rand(-160, -30);
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * Math.max(1, Math.round(w / 3)), uv.getY(k) * Math.max(1, Math.round(h / 8)));
    const m = new THREE.MeshStandardMaterial({ color: 0x0c0e14, emissiveMap: windowsTex(i), emissive: 0xffffff, emissiveIntensity: 1.2, roughness: 0.9 });
    const b = new THREE.Mesh(g, m); b.position.set(x, h / 2 - 40, z); sc.add(b);
    if (Math.random() < 0.3) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff2a2a })); bl.position.set(x, h - 39.5, z); sc.add(bl); (TT.blink = TT.blink || []).push(bl); }
  }
  const skyCv = document.createElement("canvas"); skyCv.width = 4; skyCv.height = 256; const sk = skyCv.getContext("2d");
  const gr = sk.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#04060b"); gr.addColorStop(0.55, "#0d1220"); gr.addColorStop(0.8, "#2a1c22"); gr.addColorStop(1, "#4a2a1c");
  sk.fillStyle = gr; sk.fillRect(0, 0, 4, 256);
  const skyT = new THREE.CanvasTexture(skyCv); skyT.encoding = THREE.sRGBEncoding;
  const skyM = new THREE.Mesh(new THREE.PlaneGeometry(700, 260), new THREE.MeshBasicMaterial({ map: skyT, fog: false, depthWrite: false }));
  skyM.position.set(0, 40, -240); sc.add(skyM);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(400, 80), new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0.1, depthWrite: false, fog: false }));
  glow.position.set(0, -20, -170); sc.add(glow);

  // capture the surroundings once, then use them as blurred reflections on the wet concrete
  const cubeRT = new THREE.WebGLCubeRenderTarget(256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cc = new THREE.CubeCamera(0.1, 500, cubeRT); cc.position.set(0, 0.3, 0); sc.add(cc); cc.update(r, sc);
  const pmrem = new THREE.PMREMGenerator(r); const env = pmrem.fromCubemap(cubeRT.texture).texture; sc.remove(cc);
  const ct = concreteTex(); ct.repeat.set(8, 8); const wet = puddleMask(); wet.repeat.set(3, 3);
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: ct, roughnessMap: wet, roughness: 1, metalness: 0, envMap: env, envMapIntensity: 1.35, color: 0x6a6e76 }));
  roof.rotation.x = -Math.PI / 2; roof.receiveShadow = true; sc.add(roof);
  wallM.envMap = env; wallM.envMapIntensity = 0.4;

  // the phone: real size, face-up, screen cracked
  const phone = new THREE.Group(); phone.position.set(0.12, 0.0045, 0.12); phone.rotation.y = -0.42; sc.add(phone);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.009, 0.158), new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.25, metalness: 0.75 })); body.castShadow = true; phone.add(body);
  TT.scrTex = phoneScreen();
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.15), new THREE.MeshBasicMaterial({ map: TT.scrTex, color: 0xffffff, toneMapped: false })); scr.rotation.x = -Math.PI / 2; scr.position.y = 0.0047; phone.add(scr);
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.15), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, depthWrite: false })); crack.rotation.x = -Math.PI / 2; crack.position.y = 0.0049; phone.add(crack);
  TT.phoneLight = new THREE.PointLight(0x9ad8ff, 0.8, 1.2, 2); TT.phoneLight.position.set(0.12, 0.15, 0.12); sc.add(TT.phoneLight);

  // rain streaks
  const N = 1800, pos = new Float32Array(N * 6), vel = new Float32Array(N);
  for (let i = 0; i < N; i++) { const x = rand(-6, 6), y = rand(0, 8), z = rand(-12, 0.5); pos.set([x, y, z, x - 0.01, y - 0.22, z], i * 6); vel[i] = rand(9, 13); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  TT.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xa9bcd6, transparent: true, opacity: 0.15, depthWrite: false })); TT.rainVel = vel; sc.add(TT.rain);
  // small splash rings on the concrete
  const sm = new THREE.MeshBasicMaterial({ color: 0xc8d6ea, transparent: true, opacity: 0.22, depthWrite: false });
  for (let i = 0; i < 140; i++) { const s = new THREE.Mesh(new THREE.RingGeometry(0.0025, 0.0042, 16), sm.clone()); s.rotation.x = -Math.PI / 2; s.position.set(rand(-1.5, 1.5), 0.002, rand(-3, 0.45)); s.userData.t = Math.random(); sc.add(s); TT.splashes.push(s); }

  // post: depth of field (phone in focus, city soft), then bloom
  TT.composer = new THREE.EffectComposer(r);
  TT.composer.addPass(new THREE.RenderPass(sc, cam));
  TT.bokeh = new THREE.BokehPass(sc, cam, { focus: 0.86, aperture: 0.005, maxblur: 0.008, width: innerWidth, height: innerHeight });
  TT.composer.addPass(TT.bokeh);
  TT.bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.55, 0.7);
  TT.composer.addPass(TT.bloom);
  addEventListener("resize", titleResize); titleResize();
}
function crackTex() {
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256; const c = cv.getContext("2d");
  c.strokeStyle = "rgba(230,240,255,.55)"; c.lineWidth = 1;
  const ox = 92, oy = 60;
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(ox, oy); let x = ox, y = oy, a = rand(0, 6.28); for (let k = 0; k < 6; k++) { a += rand(-0.5, 0.5); x += Math.cos(a) * rand(8, 22); y += Math.sin(a) * rand(8, 22); c.lineTo(x, y); } c.stroke(); }
  const t = new THREE.CanvasTexture(cv); return t;
}
// Each menu lives in its own place in the scene; the camera travels between them.
function shots() {
  const port = innerWidth / innerHeight < 0.9;
  return {
    menu: port ? { pos: [0.0, 0.5, 1.05], look: [0.1, -2.5, -8], fov: 72, focus: 0.93, sway: 1 } : { pos: [-0.1, 0.3, 0.95], look: [0.3, -1.12, -8], fov: 46, focus: 0.86, sway: 1 },
    settings: port ? { pos: [0.9, 1.6, -6.5], look: [2.5, -3, -40], fov: 74, focus: 40, sway: 0.6 } : { pos: [1.7, 1.5, -6.7], look: [-6, -3.5, -40], fov: 52, focus: 40, sway: 0.6 },
    dive: { pos: [0.12, 0.085, 0.13], look: [0.12, 0, 0.115], fov: port ? 64 : 44, focus: 0.085, sway: 0 },
  };
}
const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
function camTo(name, dur) {
  return new Promise(res => {
    const S0 = TT.cur, S1 = shots()[name];
    TT.shotName = name;
    TT.tw = { from: { pos: S0.pos.clone(), look: S0.look.clone(), fov: S0.fov, focus: S0.focus, sway: S0.sway }, to: S1, t0: performance.now(), t: 0, dur: dur || 2, res };
  });
}
function titleResize() {
  const w = innerWidth, h = innerHeight;
  TT.renderer.setSize(w, h, false); TT.composer.setSize(w, h); TT.bloom.resolution.set(w / 2, h / 2);
  TT.cam.aspect = w / h;
  if (TT.bokeh) TT.bokeh.uniforms.aspect.value = w / h;
  const S1 = shots()[TT.shotName || "menu"];
  if (!TT.cur) TT.cur = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 46, focus: 1, sway: 1 };
  if (!TT.tw) { TT.cur.pos.fromArray(S1.pos); TT.cur.look.fromArray(S1.look); TT.cur.fov = S1.fov; TT.cur.focus = S1.focus; TT.cur.sway = S1.sway; }
  applyQuality();
}
function applyQuality() {
  if (!TT.renderer) return;
  const q = SET.quality, dpr = window.devicePixelRatio || 1;
  TT.renderer.setPixelRatio(q === "mababa" ? Math.min(dpr, 0.85) : q === "katamtaman" ? Math.min(dpr, 1.25) : Math.min(dpr, 1.75));
  TT.renderer.setSize(innerWidth, innerHeight, false); TT.composer.setSize(innerWidth, innerHeight);
  if (TT.bokeh) TT.bokeh.enabled = q === "mataas";
  if (TT.bloom) TT.bloom.enabled = q !== "mababa";
  if (TT.rain) TT.rain.geometry.setDrawRange(0, q === "mababa" ? 1200 : 3600);
}
function titleFrame(dt) {
  TT.t += dt; const t = TT.t;
  // rain
  const p = TT.rain.geometry.attributes.position.array, v = TT.rainVel;
  for (let i = 0; i < v.length; i++) { const o = i * 6, dy = v[i] * dt; p[o + 1] -= dy; p[o + 4] -= dy; p[o] -= dy * 0.06; p[o + 3] -= dy * 0.06; if (p[o + 4] < 0) { const x = rand(-6, 6), z = rand(-12, 0.5), y = rand(7, 9); p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = x - 0.01; p[o + 4] = y - 0.22; p[o + 5] = z; } }
  TT.rain.geometry.attributes.position.needsUpdate = true;
  for (const s of TT.splashes) { s.userData.t += dt * 2.2; if (s.userData.t > 1) { s.userData.t = 0; s.position.set(rand(-1.5, 1.5), 0.002, rand(-3, 0.45)); } const k = s.userData.t; s.scale.setScalar(1 + k * 3); s.material.opacity = 0.22 * (1 - k); }
  for (const c of TT.cloth) c.rotation.z = Math.sin(t * 1.3 + c.position.x) * 0.06;
  if (TT.blink) for (const b of TT.blink) b.visible = Math.sin(t * 2 + b.position.x) > 0.2;
  // phone: static, with rare flickers of the faceless figure
  TT.scrPhase = (TT.scrPhase || 0) + dt;
  let show = null; const ph = t % 9;
  if (TT.diving) show = null; else if (ph > 6.2 && ph < 6.55) show = "face"; else if (ph > 3.0 && ph < 3.25) show = "word"; else if (ph > 0.5 && ph < 2.2) show = "text";
  if (TT.scrPhase > 1 / 24) { TT.scrPhase = 0; TT.scrTex._draw(t, show); }
  TT.phoneLight.intensity = (show === "face" ? 0.5 : 1.3) + Math.random() * 0.35;
  // lightning
  TT.nextBolt -= dt;
  if (TT.nextBolt <= 0) { TT.flash = 1; TT.nextBolt = rand(9, 18); if (TT.state !== "intro") AUD.thunder && AUD.thunder(rand(0.6, 1.8)); }
  if (TT.flash > 0) { TT.flash -= dt * 1.6; const f = Math.max(0, TT.flash) * (Math.random() < 0.7 ? 1 : 0.3) * (SET.flash ? 0.18 : 1); TT.bolt.intensity = f * 3; TT.scene.background.setRGB(0.027 + f * 0.25, 0.04 + f * 0.28, 0.063 + f * 0.34); TT.hemi.intensity = 0.55 + f * 1.5; }
  // camera: travel between shots, plus a slow handheld drift
  const cur = TT.cur;
  if (TT.tw) {
    const w = TT.tw; w.t = (performance.now() - w.t0) / 1000 / w.dur; /* wall-clock, so slow devices do not slow the move */ const k = ease(Math.min(1, w.t)), A = w.from, B = w.to;
    cur.pos.copy(A.pos).lerp(new THREE.Vector3().fromArray(B.pos), k);
    cur.look.copy(A.look).lerp(new THREE.Vector3().fromArray(B.look), k);
    cur.fov = A.fov + (B.fov - A.fov) * k; cur.focus = A.focus + (B.focus - A.focus) * k; cur.sway = A.sway + (B.sway - A.sway) * k;
    // arc upward mid-flight so the camera never clips through the parapet
    if (TT.shotName === "settings" || A.pos.z < -5) cur.pos.y += Math.sin(k * Math.PI) * 0.6;
    if (w.t >= 1) { TT.tw = null; w.res(); }
  }
  const sw = cur.sway * (SET.sway ? 1 : 0.15), c = TT.cam;
  c.position.set(cur.pos.x + Math.sin(t * 0.21) * 0.05 * sw, cur.pos.y + Math.sin(t * 0.33) * 0.02 * sw, cur.pos.z + Math.sin(t * 0.17) * 0.04 * sw);
  c.lookAt(cur.look.x + Math.sin(t * 0.12) * 0.05 * sw, cur.look.y, cur.look.z);
  if (Math.abs(c.fov - cur.fov) > 0.01) { c.fov = cur.fov; c.updateProjectionMatrix(); }
  if (TT.bokeh) TT.bokeh.uniforms.focus.value = cur.focus;
  pollPad();
  TT.composer.render();
}


// ===================== UI: main menu, settings, transitions =====================
function hasSave() { try { return !!localStorage.getItem("diwa_save_v3"); } catch (e) { return false; } }
const MENU = [
  { k: "cont", fil: "Magpatuloy", en: "Continue", d: ["Ituloy ang iyong kuwento.", "Pick up where you left off."], off: () => !hasSave(), offd: ["Wala pang naka-save na laro.", "No saved game yet."] },
  { k: "new", fil: "Bagong Laro", en: "New Game", d: ["Magsimula ng bagong kuwento.", "Begin a new story."] },
  { k: "set", fil: "Ayos", en: "Settings", d: ["Tunog, larawan, at kontrol.", "Sound, display and controls."] },
];
const TABS = [
  { id: "tunog", fil: "Tunog", en: "Audio", rows: [
    { k: "master", t: "slider", fil: "Kabuuang lakas", en: "Master volume", d: "Lakas ng lahat ng tunog. · Overall loudness of everything." },
    { k: "music", t: "slider", fil: "Musika", en: "Music", d: "Ang himig ng laro. · The game's music." },
    { k: "sfx", t: "slider", fil: "Mga epekto", en: "Sound effects", d: "Mga tunog ng menu at laban. · Menu and battle sounds." },
    { k: "amb", t: "slider", fil: "Ulan at paligid", en: "Rain & ambience", d: "Ulan, kulog, at ingay ng lungsod. · Rain, thunder and the city." },
  ] },
  { id: "laro", fil: "Laro", en: "Game", rows: [
    { k: "textSpeed", t: "choice", fil: "Bilis ng teksto", en: "Text speed", opts: [["mabagal", "Mabagal", "Slow"], ["katamtaman", "Katamtaman", "Normal"], ["mabilis", "Mabilis", "Fast"]], d: "Gaano kabilis lumabas ang mga salita sa usapan. · How fast dialogue text appears." },
    { k: "english", t: "choice", fil: "Salin sa Ingles", en: "English translation", opts: [["laging", "Laging nakikita", "Always shown"], ["pindot", "Kapag pinindot", "On tap"], ["wala", "Nakatago", "Hidden"]], d: "Para sa pag-aaral: subukang intindihin muna bago tumingin. · For learning: try to understand first, then check." },
    { k: "autoadv", t: "toggle", fil: "Kusang pagpapatuloy", en: "Auto-advance dialogue", d: "Kusang lilipat ang usapan pagkatapos basahin. · Dialogue moves on by itself." },
  ] },
  { id: "larawan", fil: "Larawan", en: "Display", rows: [
    { k: "quality", t: "choice", fil: "Kalidad", en: "Graphics quality", opts: [["mababa", "Mababa", "Low"], ["katamtaman", "Katamtaman", "Medium"], ["mataas", "Mataas", "High"]], d: "Ibaba kung bumabagal ang laro. · Lower this if the game runs slowly." },
    { k: "grain", t: "toggle", fil: "Butil ng pelikula", en: "Film grain", d: "Pinong butil na parang lumang pelikula. · A fine film-like grain." },
    { k: "bars", t: "toggle", fil: "Sinematikong guhit", en: "Cinematic bars", d: "Itim na guhit sa itaas at ibaba. · Black bars at the top and bottom." },
    { k: "sway", t: "toggle", fil: "Galaw ng kamera", en: "Camera sway", d: "Bahagyang paggalaw ng kamera. · Gentle handheld camera motion." },
    { k: "flash", t: "toggle", fil: "Bawasan ang kislap", en: "Reduce flashing lights", d: "Pinahihina ang kidlat at biglang liwanag. · Softens lightning and sudden flashes." },
  ] },
  { id: "kontrol", fil: "Kontrol", en: "Controls", rows: [
    { t: "info", fil: "Galaw at pagpili", en: "Move / select", keys: ["↑ ↓ ← →", "D-pad / L-stick", "Swipe / tap"] },
    { t: "info", fil: "Piliin", en: "Confirm", keys: ["Enter / Space", "A / ✕", "Tap"] },
    { t: "info", fil: "Bumalik", en: "Back", keys: ["Esc / Backspace", "B / ○", "← button"] },
    { t: "info", fil: "Lipat ng tab", en: "Switch tab", keys: ["Q / E", "LB / RB", "Tap a tab"] },
    { t: "info", fil: "Ibalik sa dati", en: "Reset to default", keys: ["R", "Y / △", "Reset button"] },
  ] },
];
const UI = { tab: 0, row: 0, pad: false };

function titleUI() {
  $("#title").innerHTML = `
    <div class="t-logo">
      <div class="t-bay" aria-hidden="true">ᜇᜒᜏ</div>
      <h1 class="t-name">DIWA <span>CODE</span></h1>
      <div class="t-time">MAYNILA · 3:07 AM</div>
    </div>
    <div class="t-press" id="tpress">Pindutin upang magsimula<small>Press any button</small></div>
    <nav class="t-menu" id="tmenu" aria-label="Main menu"></nav>
    <div class="t-desc" id="tdesc"></div>
    <section class="t-set" id="tset" aria-label="Settings" hidden></section>
    <div class="t-note" id="tnote" hidden></div>
    <div class="t-hints" id="thints"></div>
    <div class="t-foot">v0.1</div>`;
  applyDisplay();
}
function hints(list) {
  const g = UI.pad;
  const glyph = { ok: g ? "Ⓐ" : "⏎", back: g ? "Ⓑ" : "Esc", nav: g ? "✚" : "↑↓", lr: g ? "✚" : "←→", tab: g ? "LB/RB" : "Q/E", reset: g ? "Ⓨ" : "R" };
  const lab = { ok: ["Piliin", "Select"], back: ["Bumalik", "Back"], nav: ["Pumili", "Move"], lr: ["Baguhin", "Change"], tab: ["Tab", "Tab"], reset: ["Ibalik", "Reset"] };
  $("#thints").innerHTML = list.map(k => `<button class="hint" data-h="${k}"><kbd>${glyph[k]}</kbd>${lab[k][0]}<small>${lab[k][1]}</small></button>`).join("");
  document.querySelectorAll(".hint").forEach(b => b.onclick = () => input(b.dataset.h === "nav" ? "down" : b.dataset.h === "lr" ? "right" : b.dataset.h === "tab" ? "tabR" : b.dataset.h));
}

// ---------- main menu ----------
function drawMenu() {
  const el = $("#tmenu");
  el.innerHTML = MENU.map((m, i) => { const off = m.off && m.off(); return `<button class="t-item ${i === TT.sel ? "sel" : ""} ${off ? "off" : ""}" data-i="${i}" ${off ? 'aria-disabled="true"' : ""}><b>${m.fil}</b><small>${m.en}</small></button>`; }).join("");
  const m = MENU[TT.sel], off = m.off && m.off(), d = off ? m.offd : m.d;
  $("#tdesc").innerHTML = `<span>${d[0]}</span><small>${d[1]}</small>`;
  el.querySelectorAll(".t-item").forEach(b => {
    b.onpointerenter = () => { const i = +b.dataset.i; if (TT.sel !== i && !(MENU[i].off && MENU[i].off())) { TT.sel = i; AUD.sfxPlay("move"); drawMenu(); } };
    b.onclick = () => { const i = +b.dataset.i; if (MENU[i].off && MENU[i].off()) return AUD.sfxPlay("back"); TT.sel = i; choose(); };
  });
  hints(["nav", "ok"]);
}
function moveMenu(d) {
  for (let n = 0; n < MENU.length; n++) { TT.sel = (TT.sel + d + MENU.length) % MENU.length; if (!(MENU[TT.sel].off && MENU[TT.sel].off())) break; }
  AUD.sfxPlay("move"); drawMenu();
}
function showMenu(on) { $("#title").classList.toggle("menu-on", on); }
function pressStart() {
  if (TT.state !== "press") return;
  AUD.init(); applyAudio();
  AUD.sfxPlay("start"); AUD.playTitle();
  TT.sel = MENU.findIndex(m => !(m.off && m.off()));
  TT.state = "menu"; $("#title").classList.add("started"); showMenu(true); drawMenu();
}
async function choose() {
  const m = MENU[TT.sel]; if (!m || (m.off && m.off())) return;
  AUD.sfxPlay("ok");
  if (m.k === "set") return openSettings();
  if (m.k === "new" || m.k === "cont") return dive();
}

// ---------- transition: into the phone ----------
async function dive() {
  TT.state = "busy"; showMenu(false); $("#title").classList.add("hide-logo"); $("#thints").innerHTML = "";
  AUD.sfxPlay("dive");
  TT.diving = true;
  await camTo("dive", 2.4);
  $("#static").classList.add("on");
  await wait(1100);
  const n = $("#tnote"); n.hidden = false;
  n.innerHTML = `<div><b>Ang Gabing Tumahimik</b><span>Ang pambungad na eksena ang susunod na gagawin.</span><small>The opening cutscene is the next piece to be built.</small><button class="t-back" id="tnback">Bumalik <small>Back</small></button></div>`;
  TT.state = "note"; hints(["back"]);
  $("#tnback").onclick = () => input("back");
}
async function undive() {
  TT.state = "busy"; AUD.sfxPlay("back");
  $("#tnote").hidden = true; $("#static").classList.remove("on");
  TT.diving = false;
  await camTo("menu", 2.0);
  $("#title").classList.remove("hide-logo"); TT.state = "menu"; showMenu(true); drawMenu();
}

// ---------- settings ----------
async function openSettings() {
  TT.state = "busy"; showMenu(false); $("#title").classList.add("hide-logo"); $("#thints").innerHTML = "";
  AUD.sfxPlay("whoosh");
  await camTo("settings", 2.2);
  UI.row = 0; drawSettings();
  const p = $("#tset"); p.hidden = false; requestAnimationFrame(() => p.classList.add("in"));
  TT.state = "settings";
}
async function closeSettings() {
  TT.state = "busy"; AUD.sfxPlay("back");
  const p = $("#tset"); p.classList.remove("in"); await wait(350); p.hidden = true;
  AUD.sfxPlay("whoosh");
  await camTo("menu", 2.0);
  $("#title").classList.remove("hide-logo"); TT.state = "menu"; showMenu(true); drawMenu();
}
const valLabel = (r) => {
  const v = SET[r.k];
  if (r.t === "slider") return Math.round(v * 100);
  if (r.t === "toggle") return v ? "Bukas" : "Sarado";
  const o = r.opts.find(o => o[0] === v) || r.opts[0]; return o[1];
};
function drawSettings() {
  const T = TABS[UI.tab], rows = T.rows;
  UI.row = Math.min(UI.row, rows.length - 1);
  const r = rows[UI.row];
  $("#tset").innerHTML = `
    <header><h2>Ayos <small>Settings</small></h2>
      <nav class="tabs" role="tablist">${TABS.map((t, i) => `<button role="tab" aria-selected="${i === UI.tab}" class="tab ${i === UI.tab ? "on" : ""}" data-t="${i}">${t.fil}<small>${t.en}</small></button>`).join("")}</nav></header>
    <div class="rows" role="list">${rows.map((r, i) => rowHTML(r, i)).join("")}</div>
    <footer><p class="rdesc">${r.d ? esc(r.d.split(" · ")[0]) + `<small>${esc(r.d.split(" · ")[1] || "")}</small>` : `${esc(r.fil)}<small>${esc(r.en)}</small>`}</p>
      ${T.id === "kontrol" ? "" : `<button class="reset" id="sreset">Ibalik sa dati <small>Reset tab</small></button>`}</footer>`;
  const P = $("#tset");
  P.querySelectorAll(".tab").forEach(b => b.onclick = () => { UI.tab = +b.dataset.t; UI.row = 0; AUD.sfxPlay("move"); drawSettings(); });
  P.querySelectorAll(".row").forEach(el => {
    const i = +el.dataset.i;
    el.onpointerenter = () => { if (UI.row !== i) { UI.row = i; AUD.sfxPlay("move"); drawSettings(); } };
    el.querySelectorAll("[data-d]").forEach(b => b.onclick = e => { e.stopPropagation(); UI.row = i; change(+b.dataset.d); });
    const tg = el.querySelector(".tgl"); if (tg) tg.onclick = e => { e.stopPropagation(); UI.row = i; change(1); };
    const sl = el.querySelector("input[type=range]");
    if (sl) { sl.oninput = e => { UI.row = i; SET[rows[i].k] = +e.target.value / 100; apply(rows[i].k); el.querySelector(".v").textContent = e.target.value; e.target.style.setProperty("--p", e.target.value + "%"); }; sl.onchange = () => { saveSettings(); AUD.sfxPlay("tick"); }; }
  });
  const rs = $("#sreset"); if (rs) rs.onclick = () => input("reset");
  hints(T.id === "kontrol" ? ["tab", "back"] : ["nav", "lr", "tab", "reset", "back"]);
  const sel = P.querySelector(".row.sel"); if (sel) sel.scrollIntoView({ block: "nearest" });
}
function rowHTML(r, i) {
  const sel = i === UI.row ? "sel" : "";
  if (r.t === "info") return `<div class="row info ${sel}" data-i="${i}" role="listitem"><span class="lb">${r.fil}<small>${r.en}</small></span><span class="keys">${r.keys.map((k, j) => `<kbd title="${["Keyboard", "Controller", "Touch"][j]}">${k}</kbd>`).join("")}</span></div>`;
  let ctl = "";
  if (r.t === "slider") ctl = `<span class="sl"><button data-d="-1" aria-label="Lower">−</button><input type="range" min="0" max="100" step="5" value="${Math.round(SET[r.k] * 100)}" style="--p:${Math.round(SET[r.k] * 100)}%" aria-label="${r.en}"><button data-d="1" aria-label="Higher">+</button><span class="v">${valLabel(r)}</span></span>`;
  if (r.t === "toggle") ctl = `<button class="tgl ${SET[r.k] ? "on" : ""}" role="switch" aria-checked="${!!SET[r.k]}" aria-label="${r.en}"><i></i><span>${valLabel(r)}</span></button>`;
  if (r.t === "choice") { const o = r.opts.find(o => o[0] === SET[r.k]) || r.opts[0]; ctl = `<span class="ch"><button data-d="-1" aria-label="Previous">◀</button><span class="cv">${o[1]}<small>${o[2]}</small></span><button data-d="1" aria-label="Next">▶</button></span><span class="dots">${r.opts.map(x => `<i class="${x[0] === SET[r.k] ? "on" : ""}"></i>`).join("")}</span>`; }
  return `<div class="row ${sel}" data-i="${i}" role="listitem"><span class="lb">${r.fil}<small>${r.en}</small></span>${ctl}</div>`;
}
function change(d) {
  const r = TABS[UI.tab].rows[UI.row]; if (!r || r.t === "info") return;
  if (r.t === "slider") SET[r.k] = Math.max(0, Math.min(1, Math.round((SET[r.k] + d * 0.05) * 100) / 100));
  if (r.t === "toggle") SET[r.k] = !SET[r.k];
  if (r.t === "choice") { const i = r.opts.findIndex(o => o[0] === SET[r.k]); SET[r.k] = r.opts[(i + d + r.opts.length) % r.opts.length][0]; }
  apply(r.k); saveSettings(); AUD.sfxPlay("tick"); drawSettings();
}
function resetTab() {
  for (const r of TABS[UI.tab].rows) if (r.k) { SET[r.k] = SET_DEFAULT[r.k]; apply(r.k); }
  saveSettings(); AUD.sfxPlay("ok"); drawSettings();
}
function apply(k) {
  if (["master", "music", "sfx", "amb"].includes(k)) applyAudio();
  if (["grain", "bars"].includes(k)) applyDisplay();
  if (k === "quality") applyQuality();
}
function applyAudio() { if (!AUD.ctx) return; AUD.setVol("master", SET.master); AUD.setVol("music", SET.music); AUD.setVol("sfx", SET.sfx); AUD.setVol("amb", SET.amb); }
function applyDisplay() { $("#grain").hidden = !SET.grain; document.querySelector(".bars").hidden = !SET.bars; }

// ---------- one input layer for keyboard, controller and touch ----------
function input(a) {
  if (!TT.on) return;
  if (TT.state === "press") return pressStart();
  if (TT.state === "menu") {
    if (a === "up") moveMenu(-1); if (a === "down") moveMenu(1); if (a === "ok") choose();
    return;
  }
  if (TT.state === "note") { if (a === "back" || a === "ok") undive(); return; }
  if (TT.state === "settings") {
    const rows = TABS[UI.tab].rows;
    if (a === "back") return closeSettings();
    if (a === "up") { UI.row = (UI.row - 1 + rows.length) % rows.length; AUD.sfxPlay("move"); drawSettings(); }
    if (a === "down") { UI.row = (UI.row + 1) % rows.length; AUD.sfxPlay("move"); drawSettings(); }
    if (a === "left") change(-1); if (a === "right") change(1);
    if (a === "ok") { const r = rows[UI.row]; if (r.t === "toggle" || r.t === "choice") change(1); }
    if (a === "tabL" || a === "tabR") { UI.tab = (UI.tab + (a === "tabR" ? 1 : -1) + TABS.length) % TABS.length; UI.row = 0; AUD.sfxPlay("move"); drawSettings(); }
    if (a === "reset" && TABS[UI.tab].id !== "kontrol") resetTab();
  }
}
const KEYMAP = { ArrowUp: "up", w: "up", ArrowDown: "down", s: "down", ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", Enter: "ok", " ": "ok", Escape: "back", Backspace: "back", q: "tabL", e: "tabR", r: "reset" };
addEventListener("keydown", e => {
  if (!TT.on) return;
  if (document.activeElement && document.activeElement.type === "range" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); }
  UI.pad = false;
  if (TT.state === "press") { if (!e.repeat) input("ok"); return; }
  const a = KEYMAP[e.key] || KEYMAP[e.key.toLowerCase()]; if (!a) return;
  e.preventDefault(); input(a);
});
// controller (Gamepad API), polled every frame with key-repeat
const PAD = { held: {}, next: {} };
function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; const gp = pads && [...pads].find(p => p);
  if (!gp) return;
  const ax = gp.axes || [], b = i => gp.buttons[i] && gp.buttons[i].pressed;
  const st = { up: b(12) || ax[1] < -0.5, down: b(13) || ax[1] > 0.5, left: b(14) || ax[0] < -0.5, right: b(15) || ax[0] > 0.5, ok: b(0), back: b(1), reset: b(3), tabL: b(4), tabR: b(5) };
  const now = performance.now();
  for (const k in st) {
    if (st[k] && !PAD.held[k]) { PAD.held[k] = true; PAD.next[k] = now + 380; UI.pad = true; input(TT.state === "press" ? "ok" : k); }
    else if (st[k] && ["up", "down", "left", "right"].includes(k) && now > PAD.next[k]) { PAD.next[k] = now + 110; input(k); }
    else if (!st[k]) PAD.held[k] = false;
  }
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- boot ----------
async function titleStart() {
  try { await Promise.all([document.fonts.load('44px "Baybayin"'), document.fonts.load('700 15px "Rajdhani"'), document.fonts.load('600 15px "Rajdhani"')]); } catch (e) {}
  titleBuild(); titleUI();
  TT.on = true; TT.state = "intro";
  let last = performance.now();
  const loop = now => { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (TT.on) titleFrame(dt); };
  requestAnimationFrame(loop);
  requestAnimationFrame(() => $("#title").classList.add("in"));
  setTimeout(() => { TT.state = "press"; $("#title").classList.add("ready"); }, 3200);
  $("#screen").addEventListener("pointerdown", () => { if (TT.state === "press") pressStart(); });
}
document.addEventListener("DOMContentLoaded", titleStart);
