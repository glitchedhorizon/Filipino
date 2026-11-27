// ===================== TITLE SCREEN =====================
// 3:07 a.m. A rooftop in Manila in the rain. A phone lies face-up on the wet concrete,
// its screen full of static. Something without a face flickers through it.
const TT = { on: false, t: 0, state: "intro", sel: 0, items: [], drops: null, splashes: [], flash: 0, nextBolt: 6 };
const SET = (() => { try { return Object.assign({ music: 0.7, sfx: 0.8, tr: true }, JSON.parse(localStorage.getItem("diwa_settings") || "{}")); } catch (e) { return { music: 0.7, sfx: 0.8, tr: true }; } })();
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
  TT.camBase = new THREE.Vector3(-0.1, 0.3, 0.95); TT.look = new THREE.Vector3(0.3, -1.12, -8);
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
function titleResize() {
  const w = innerWidth, h = innerHeight;
  TT.renderer.setSize(w, h, false); TT.composer.setSize(w, h); TT.bloom.resolution.set(w / 2, h / 2);
  TT.cam.aspect = w / h;
  // portrait screens: wider lens, slightly higher, so the phone and the skyline both fit
  const port = w / h < 0.9;
  TT.cam.fov = port ? 72 : 46;
  TT.camBase.set(port ? 0.0 : -0.1, port ? 0.5 : 0.3, port ? 1.05 : 0.95); TT.look.set(port ? 0.1 : 0.3, port ? -2.5 : -1.12, -8);
  if (TT.bokeh) { TT.bokeh.uniforms.aspect.value = w / h; }
  TT.cam.updateProjectionMatrix();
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
  if (ph > 6.2 && ph < 6.55) show = "face"; else if (ph > 3.0 && ph < 3.25) show = "word"; else if (ph > 0.5 && ph < 2.2) show = "text";
  if (TT.scrPhase > 1 / 24) { TT.scrPhase = 0; TT.scrTex._draw(t, show); }
  TT.phoneLight.intensity = (show === "face" ? 0.5 : 1.3) + Math.random() * 0.35;
  // lightning
  TT.nextBolt -= dt;
  if (TT.nextBolt <= 0) { TT.flash = 1; TT.nextBolt = rand(9, 18); if (TT.state !== "intro") AUD.thunder && AUD.thunder(rand(0.6, 1.8)); }
  if (TT.flash > 0) { TT.flash -= dt * 1.6; const f = Math.max(0, TT.flash) * (Math.random() < 0.7 ? 1 : 0.3); TT.bolt.intensity = f * 3; TT.scene.background.setRGB(0.027 + f * 0.25, 0.04 + f * 0.28, 0.063 + f * 0.34); TT.hemi.intensity = 0.55 + f * 1.5; }
  // camera: a slow, handheld drift
  const c = TT.cam;
  c.position.set(TT.camBase.x + Math.sin(t * 0.21) * 0.05, TT.camBase.y + Math.sin(t * 0.33) * 0.02, TT.camBase.z + Math.sin(t * 0.17) * 0.04);
  c.lookAt(TT.look.x + Math.sin(t * 0.12) * 0.05, TT.look.y, TT.look.z);
  TT.composer.render();
}

// ---------- UI ----------
function hasSave() { try { return !!localStorage.getItem("diwa_save_v3"); } catch (e) { return false; } }
function titleUI() {
  $("#title").innerHTML = `
    <div class="t-logo">
      <div class="t-bay" aria-hidden="true">ᜇᜒᜏ</div>
      <h1 class="t-name">DIWA <span>CODE</span></h1>
      <div class="t-time">MAYNILA · 3:07 AM</div>
    </div>
    <div class="t-press" id="tpress">Pindutin upang magsimula<small>Press any button</small></div>
    <nav class="t-menu" id="tmenu" aria-label="Main menu"></nav>
    <div class="t-panel" id="tpanel" hidden></div>
    <div class="t-foot">v0.1</div>`;
}
const MENU = () => [
  hasSave() ? { k: "cont", fil: "Magpatuloy", en: "Continue" } : null,
  { k: "new", fil: "Bagong Laro", en: "New Game" },
  { k: "set", fil: "Ayos", en: "Settings" },
].filter(Boolean);
function drawMenu() {
  TT.items = MENU(); TT.sel = Math.min(TT.sel, TT.items.length - 1);
  $("#tmenu").innerHTML = TT.items.map((m, i) => `<button class="t-item ${i === TT.sel ? "sel" : ""}" data-i="${i}"><b>${m.fil}</b><small>${m.en}</small></button>`).join("");
  document.querySelectorAll(".t-item").forEach(b => {
    b.onpointerenter = () => { if (TT.sel !== +b.dataset.i) { TT.sel = +b.dataset.i; AUD.sfxPlay("move"); drawMenu(); } };
    b.onclick = () => { TT.sel = +b.dataset.i; choose(); };
  });
}
function pressStart() {
  if (TT.state !== "press") return;
  AUD.init(); AUD.setVol("music", SET.music); AUD.setVol("sfx", SET.sfx);
  AUD.sfxPlay("start"); AUD.playTitle();
  TT.state = "menu"; $("#title").classList.add("menu-on"); drawMenu();
}
function choose() {
  const m = TT.items[TT.sel]; if (!m) return;
  AUD.sfxPlay("ok");
  if (m.k === "set") return openSettings();
  return openPanel(`<h2>${m.fil}</h2><p>Susunod: ang pambungad na eksena at ang pagpili ng karakter.</p><p class="en">Next to be built: the opening cutscene, then choosing your character.</p>`);
}
function openPanel(html) {
  TT.state = "panel";
  const p = $("#tpanel"); p.hidden = false;
  p.innerHTML = `<div class="t-card">${html}<button class="t-back" id="tback">Bumalik <small>Back</small></button></div>`;
  $("#tback").onclick = closePanel; $("#tback").focus();
}
function closePanel() { AUD.sfxPlay("back"); $("#tpanel").hidden = true; TT.state = "menu"; drawMenu(); }
function openSettings() {
  openPanel(`<h2>Ayos <small>Settings</small></h2>
    <label class="t-row" for="vm"><span>Musika <small>Music</small></span><input id="vm" type="range" min="0" max="1" step="0.05" value="${SET.music}"></label>
    <label class="t-row" for="vs"><span>Tunog <small>Sound</small></span><input id="vs" type="range" min="0" max="1" step="0.05" value="${SET.sfx}"></label>
    <label class="t-row" for="vt"><span>Ipakita ang salin <small>Show English</small></span><input id="vt" type="checkbox" ${SET.tr ? "checked" : ""}></label>`);
  $("#vm").oninput = e => { SET.music = +e.target.value; AUD.setVol("music", SET.music); saveSettings(); };
  $("#vs").oninput = e => { SET.sfx = +e.target.value; AUD.setVol("sfx", SET.sfx); saveSettings(); };
  $("#vs").onchange = () => AUD.sfxPlay("ok");
  $("#vt").onchange = e => { SET.tr = e.target.checked; saveSettings(); };
}
addEventListener("keydown", e => {
  if (!TT.on) return;
  if (TT.state === "press") { if (!e.repeat) pressStart(); return; }
  if (TT.state === "panel") { if (e.key === "Escape" || e.key === "Backspace") closePanel(); return; }
  if (TT.state !== "menu") return;
  if (e.key === "ArrowDown" || e.key === "s") { TT.sel = (TT.sel + 1) % TT.items.length; AUD.sfxPlay("move"); drawMenu(); e.preventDefault(); }
  if (e.key === "ArrowUp" || e.key === "w") { TT.sel = (TT.sel - 1 + TT.items.length) % TT.items.length; AUD.sfxPlay("move"); drawMenu(); e.preventDefault(); }
  if (e.key === "Enter" || e.key === " ") { choose(); e.preventDefault(); }
});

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
