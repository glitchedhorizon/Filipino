// ===================== TITLE SCREEN =====================
// A night drive through a Manila skyline that is turning into data, under a sun with eight rays.
const TT = { on: false, scene: null, cam: null, renderer: null, composer: null, bloom: null, towers: [], glyphs: [], blinkers: [], t: 0, speed: 7, state: "intro", sel: 0, items: [] };
const BAYBAYIN = ["ᜀ", "ᜁ", "ᜂ", "ᜃ", "ᜄ", "ᜅ", "ᜆ", "ᜇ", "ᜈ", "ᜉ", "ᜊ", "ᜋ", "ᜌ", "ᜎ", "ᜏ", "ᜐ", "ᜑ"];
const SET = (() => { try { return Object.assign({ music: 0.7, sfx: 0.8, tr: true }, JSON.parse(localStorage.getItem("diwa_settings") || "{}")); } catch (e) { return { music: 0.7, sfx: 0.8, tr: true }; } })();
function saveSettings() { try { localStorage.setItem("diwa_settings", JSON.stringify(SET)); } catch (e) {} }
const rand = (a, b) => a + Math.random() * (b - a);
const $ = s => document.querySelector(s);

// ---------- textures ----------
function towerTextures(seed) {
  const W = 64, H = 128, base = document.createElement("canvas"), emi = document.createElement("canvas");
  base.width = emi.width = W; base.height = emi.height = H;
  const b = base.getContext("2d"), e = emi.getContext("2d");
  b.fillStyle = "#0b0d18"; b.fillRect(0, 0, W, H); e.fillStyle = "#000"; e.fillRect(0, 0, W, H);
  const cols = 4 + (seed % 3), rows = 14, cw = W / cols, rh = H / rows;
  const warm = ["#ffb35a", "#ffd08a", "#ff9a4a"], cool = ["#5af0ff", "#8ab4ff", "#c58aff"];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const px = x * cw + cw * 0.22, py = y * rh + rh * 0.25, w = cw * 0.56, h = rh * 0.5;
    b.fillStyle = "#141826"; b.fillRect(px, py, w, h);
    const r = Math.random();
    if (r < 0.26) { const c = (seed % 2 ? cool : warm)[Math.floor(Math.random() * 3)]; e.fillStyle = c; e.globalAlpha = rand(0.45, 1); e.fillRect(px, py, w, h); b.fillStyle = c; b.fillRect(px, py, w, h); }
  }
  e.globalAlpha = 1;
  const mk = cv => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.magFilter = THREE.NearestFilter; return t; };
  return [mk(base), mk(emi)];
}
function glyphTexture(ch, color) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 64;
  const c = cv.getContext("2d"); c.fillStyle = color; c.font = '46px "Baybayin", serif'; c.textAlign = "center"; c.textBaseline = "middle";
  c.shadowColor = color; c.shadowBlur = 10; c.fillText(ch, 32, 34);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}
function signTexture(text, color) {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 64;
  const c = cv.getContext("2d"); c.fillStyle = "#000"; c.fillRect(0, 0, 256, 64);
  c.strokeStyle = color; c.lineWidth = 3; c.strokeRect(4, 4, 248, 56);
  c.fillStyle = color; c.font = '700 34px "Rajdhani", sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, 128, 34);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}

// ---------- shaders ----------
const SKY_SH = {
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `varying vec3 vDir; uniform float uTime;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      float y = vDir.y;
      vec3 zen = vec3(0.005,0.008,0.03), mid = vec3(0.05,0.02,0.09), hor = vec3(0.30,0.05,0.16);
      vec3 col = mix(hor, mid, smoothstep(-0.02, 0.12, y)); col = mix(col, zen, smoothstep(0.12, 0.6, y));
      vec2 sp = floor(vDir.xz / (y + 0.35) * 220.0);
      float s = step(0.9975, h(sp)) * smoothstep(0.08, 0.4, y);
      col += vec3(0.8,0.85,1.0) * s * (0.6 + 0.4 * sin(uTime * 2.0 + h(sp) * 30.0));
      gl_FragColor = vec4(col, 1.0);
    }`,
};
const SUN_SH = {
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `varying vec2 vUv; uniform float uTime;
    void main(){
      vec2 p = vUv * 2.0 - 1.0; float r = length(p);
      float disc = smoothstep(0.5, 0.49, r);
      // horizontal cuts in the lower half of the disc
      float y = p.y; float band = 0.0;
      if (y < 0.12) { float k = (0.12 - y) / 0.62; float w = 0.012 + k * 0.05; float f = fract((y + uTime * 0.02) * 9.0); band = step(f, w * 9.0); }
      vec3 top = vec3(1.0, 0.82, 0.25), bot = vec3(1.0, 0.16, 0.36);
      vec3 col = mix(bot, top, smoothstep(-0.5, 0.45, y)) * disc * (1.0 - band);
      // eight rays
      float a = atan(p.y, p.x); float rays = pow(abs(cos(a * 4.0)), 60.0) * smoothstep(1.0, 0.5, r) * step(0.5, r) * 0.55;
      float glow = exp(-max(r - 0.5, 0.0) * 6.0) * 0.55 * step(0.5, r);
      col += vec3(1.0, 0.35, 0.3) * (glow + rays);
      float alpha = max(disc * (1.0 - band), glow + rays);
      gl_FragColor = vec4(col, alpha);
    }`,
};
const GRID_SH = {
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW; uniform float uScroll; uniform vec3 uCam;
    float grid(vec2 p, float s){ vec2 g = abs(fract(p / s - 0.5) - 0.5) / fwidth(p / s); return 1.0 - min(min(g.x, g.y), 1.0); }
    void main(){
      vec2 p = vec2(vW.x, vW.z + uScroll);
      float d = length(vW.xz - uCam.xz);
      float g1 = grid(p, 2.0), g2 = grid(p, 10.0);
      float road = smoothstep(7.0, 6.6, abs(vW.x));
      vec3 col = vec3(0.004, 0.006, 0.016);
      col += vec3(0.05, 0.55, 0.85) * g1 * 0.55 * road + vec3(0.03, 0.25, 0.45) * g1 * 0.25 * (1.0 - road);
      col += vec3(0.9, 0.12, 0.6) * g2 * 0.7;
      float edge = smoothstep(0.25, 0.0, abs(abs(vW.x) - 6.8));
      col += vec3(1.0, 0.15, 0.4) * edge * 1.4;
      float fade = exp(-d * 0.012);
      col = mix(vec3(0.30,0.05,0.16) * 0.55, col, fade);
      gl_FragColor = vec4(col, 1.0);
    }`,
};

// ---------- build ----------
function titleBuild() {
  const cv = $("#cv");
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); r.outputEncoding = THREE.sRGBEncoding;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  TT.renderer = r;
  const sc = TT.scene = new THREE.Scene();
  sc.fog = new THREE.Fog(0x1c0716, 40, 210);
  const cam = TT.cam = new THREE.PerspectiveCamera(62, 1, 0.1, 600);
  cam.position.set(0, 3.2, 12);
  // sky
  TT.skyU = { uTime: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ uniforms: TT.skyU, vertexShader: SKY_SH.vertexShader, fragmentShader: SKY_SH.fragmentShader, side: THREE.BackSide, depthWrite: false, fog: false }));
  sc.add(sky);
  // sun
  TT.sunU = { uTime: { value: 0 } };
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), new THREE.ShaderMaterial({ uniforms: TT.sunU, vertexShader: SUN_SH.vertexShader, fragmentShader: SUN_SH.fragmentShader, transparent: true, depthWrite: false, fog: false }));
  sun.position.set(0, 18, -330); sc.add(sun); TT.sun = sun;
  // ground grid
  TT.gridU = { uScroll: { value: 0 }, uCam: { value: cam.position } };
  const gm = new THREE.ShaderMaterial({ uniforms: TT.gridU, vertexShader: GRID_SH.vertexShader, fragmentShader: GRID_SH.fragmentShader, extensions: { derivatives: true } });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), gm); ground.rotation.x = -Math.PI / 2; sc.add(ground);
  // lights
  sc.add(new THREE.HemisphereLight(0x3a4a8a, 0x2a0818, 0.6));
  const back = new THREE.DirectionalLight(0xff4a7a, 0.9); back.position.set(0, 20, -200); sc.add(back);
  // towers
  const texSets = [0, 1, 2, 3, 4, 5].map(towerTextures);
  const signs = [["SINAGNET", "#1ad8ff"], ["KAPIHAN", "#ff2ad8"], ["24/7 BUKAS", "#ffc21a"], ["PALENGKE", "#2aff9a"], ["DIWA", "#ff2a4a"], ["LAKAD", "#1ad8ff"]].map(([t, c]) => [signTexture(t, c), c]);
  const glyphT = BAYBAYIN.map(g => glyphTexture(g, "#ffffff"));
  for (let i = 0; i < 90; i++) {
    const side = i % 2 ? 1 : -1, far = i % 3 === 0;
    const w = rand(4, 9), d = rand(4, 9), h = far ? rand(24, 70) : rand(9, 36);
    const x = side * (far ? rand(26, 70) : rand(9.5, 24));
    const z = rand(-320, 20);
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * Math.round(w / 2.5), uv.getY(k) * Math.round(h / 6));
    const [tb, te] = texSets[i % texSets.length];
    const m = new THREE.MeshStandardMaterial({ color: 0x8890a8, map: tb, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: far ? 0.7 : 1.2, roughness: 0.65, metalness: 0.4 });
    const tw = new THREE.Mesh(g, m); tw.position.set(x, h / 2, z);
    const grp = new THREE.Group(); grp.add(tw); grp.position.z = 0;
    // neon edge strip facing the road
    if (!far && Math.random() < 0.6) {
      const col = ["#1ad8ff", "#ff2ad8", "#ff2a4a", "#ffc21a"][i % 4];
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, h * rand(0.5, 0.95), 0.18), new THREE.MeshBasicMaterial({ color: col }));
      strip.position.set(x - side * w / 2, strip.geometry.parameters.height / 2 + 0.5, z + d / 2); grp.add(strip);
    }
    // signs
    if (!far && Math.random() < 0.35) {
      const [st, col] = signs[i % signs.length];
      const sgn = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: st, transparent: true, color: 0xffffff }));
      sgn.position.set(x - side * (w / 2 + 0.05), rand(5, Math.min(h - 2, 14)), z); sgn.rotation.y = side * -Math.PI / 2; grp.add(sgn);
    }
    // vertical Baybayin neon
    if (!far && Math.random() < 0.3) {
      for (let k = 0; k < 3; k++) {
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: glyphT[(i + k) % glyphT.length], transparent: true, color: new THREE.Color(["#ffc21a", "#1ad8ff", "#ff2ad8"][i % 3]), blending: THREE.AdditiveBlending, depthWrite: false }));
        gl.position.set(x - side * (w / 2 + 0.06), 4 + k * 1.7, z + d / 4); gl.rotation.y = side * -Math.PI / 2; grp.add(gl);
      }
    }
    // rooftop antenna light
    if (Math.random() < 0.5) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3, 4), new THREE.MeshStandardMaterial({ color: 0x222233 }));
      ant.position.set(x, h + 1.5, z); grp.add(ant);
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a3a }));
      bl.position.set(x, h + 3.1, z); grp.add(bl); TT.blinkers.push({ o: bl, p: Math.random() * 6 });
    }
    sc.add(grp); TT.towers.push({ grp, z0: z });
  }
  // Baybayin rain
  for (let i = 0; i < 160; i++) {
    const col = ["#1ad8ff", "#1ad8ff", "#ffc21a", "#ff2ad8"][i % 4];
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glyphT[i % glyphT.length], color: new THREE.Color(col), transparent: true, opacity: rand(0.25, 0.85), blending: THREE.AdditiveBlending, depthWrite: false }));
    const s = rand(0.35, 1.0); sp.scale.set(s, s, s);
    sp.position.set(rand(-26, 26), rand(0, 30), rand(-150, 10));
    sc.add(sp); TT.glyphs.push({ sp, v: rand(1.2, 4.0) });
  }
  // dust particles
  const N = 600, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = rand(-40, 40); pos[i * 3 + 1] = rand(0.2, 25); pos[i * 3 + 2] = rand(-200, 15); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  TT.dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x9adfff, size: 0.09, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  sc.add(TT.dust);
  // post-processing
  TT.composer = new THREE.EffectComposer(r);
  TT.composer.addPass(new THREE.RenderPass(sc, cam));
  TT.bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 1.15, 0.6, 0.55);
  TT.composer.addPass(TT.bloom);
  addEventListener("resize", titleResize); titleResize();
}
function titleResize() {
  const w = innerWidth, h = innerHeight;
  TT.renderer.setSize(w, h, false); TT.composer.setSize(w, h); TT.bloom.resolution.set(w / 2, h / 2);
  TT.cam.aspect = w / h; TT.cam.fov = w / h < 0.8 ? 78 : 62; TT.cam.updateProjectionMatrix();
}
function titleFrame(dt) {
  TT.t += dt; const t = TT.t, v = TT.speed * dt;
  TT.skyU.uTime.value = t; TT.sunU.uTime.value = t;
  TT.gridU.uScroll.value -= v;
  for (const tw of TT.towers) { tw.grp.position.z += v; if (tw.z0 + tw.grp.position.z > 30) tw.grp.position.z -= 350; }
  for (const g of TT.glyphs) { g.sp.position.y -= g.v * dt; g.sp.position.z += v; if (g.sp.position.y < 0 || g.sp.position.z > 14) { g.sp.position.y = rand(18, 32); g.sp.position.z = rand(-150, -20); g.sp.position.x = rand(-26, 26); } }
  TT.dust.position.z += v * 0.5; if (TT.dust.position.z > 100) TT.dust.position.z = 0;
  for (const b of TT.blinkers) b.o.visible = Math.sin(t * 2.5 + b.p) > 0.3;
  // camera: slow drift and sway
  const c = TT.cam;
  c.position.x = Math.sin(t * 0.13) * 1.4; c.position.y = 3.2 + Math.sin(t * 0.21) * 0.35;
  c.lookAt(Math.sin(t * 0.1) * 2, 7.5, -120);
  c.rotation.z += Math.sin(t * 0.17) * 0.012;
  TT.composer.render();
}

// ---------- UI ----------
function hasSave() { try { return !!localStorage.getItem("diwa_save_v3"); } catch (e) { return false; } }
function titleUI() {
  const el = $("#title");
  el.innerHTML = `
    <div class="t-logo">
      <div class="t-bay" aria-hidden="true">ᜇᜒᜏ</div>
      <h1 class="t-name" aria-label="Diwa Code"><span class="glitch" data-t="DIWA">DIWA</span><span class="glitch red" data-t="CODE">CODE</span></h1>
      <div class="t-rule"><i></i><span>ISANG KUWENTO SA SINAGNET</span><i></i></div>
      <div class="t-sub">A STORY OF SINAGNET</div>
    </div>
    <div class="t-press" id="tpress">PINDUTIN UPANG MAGSIMULA<small>PRESS START</small></div>
    <nav class="t-menu" id="tmenu" aria-label="Main menu"></nav>
    <div class="t-panel" id="tpanel" hidden></div>
    <div class="t-foot"><span>v0.1 · Bagong simula</span><span>Filipino · English</span></div>`;
}
const MENU = () => [
  hasSave() ? { k: "cont", fil: "Magpatuloy", en: "Continue" } : null,
  { k: "new", fil: "Bagong Laro", en: "New Game" },
  { k: "set", fil: "Ayos", en: "Settings" },
  { k: "cred", fil: "Mga Gumawa", en: "Credits" },
].filter(Boolean);
function drawMenu() {
  TT.items = MENU();
  TT.sel = Math.min(TT.sel, TT.items.length - 1);
  $("#tmenu").innerHTML = TT.items.map((m, i) => `<button class="t-item ${i === TT.sel ? "sel" : ""}" data-i="${i}"><span class="cur">▶</span><b>${m.fil}</b><small>${m.en}</small></button>`).join("");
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
  if (m.k === "cred") return openCredits();
  if (m.k === "new" || m.k === "cont") return openPanel(`<h2>${m.k === "new" ? "Bagong Laro" : "Magpatuloy"}</h2><p>Ang susunod na bahagi ay ang paglikha ng iyong karakter.</p><p class="en">Next step: character creation. It's being built one piece at a time.</p>`);
}
function openPanel(html) {
  TT.state = "panel";
  const p = $("#tpanel"); p.hidden = false;
  p.innerHTML = `<div class="t-card">${html}<button class="t-back" id="tback">← Bumalik <small>Back</small></button></div>`;
  $("#tback").onclick = closePanel; $("#tback").focus();
}
function closePanel() { AUD.sfxPlay("back"); $("#tpanel").hidden = true; TT.state = "menu"; drawMenu(); }
function openSettings() {
  openPanel(`<h2>Ayos <small>Settings</small></h2>
    <label class="t-row" for="vm"><span>Musika <small>Music</small></span><input id="vm" type="range" min="0" max="1" step="0.05" value="${SET.music}"></label>
    <label class="t-row" for="vs"><span>Tunog <small>Sound effects</small></span><input id="vs" type="range" min="0" max="1" step="0.05" value="${SET.sfx}"></label>
    <label class="t-row" for="vt"><span>Ipakita ang salin <small>Show English translations</small></span><input id="vt" type="checkbox" ${SET.tr ? "checked" : ""}></label>`);
  $("#vm").oninput = e => { SET.music = +e.target.value; AUD.setVol("music", SET.music); saveSettings(); };
  $("#vs").oninput = e => { SET.sfx = +e.target.value; AUD.setVol("sfx", SET.sfx); saveSettings(); };
  $("#vs").onchange = () => AUD.sfxPlay("ok");
  $("#vt").onchange = e => { SET.tr = e.target.checked; saveSettings(); };
}
function openCredits() {
  openPanel(`<h2>Mga Gumawa <small>Credits</small></h2>
    <p><b>Diwa Code</b> — isang orihinal na laro para matuto ng Filipino.<br><span class="en">An original game for learning Filipino.</span></p>
    <p class="en">3D: three.js (MIT). Fonts: Noto Sans Tagalog, Rajdhani, Inter (SIL Open Font License). Music and sound are generated live in your browser.</p>
    <p class="en">The script on the title is Baybayin: ᜇᜒᜏ reads “Diwa”.</p>`);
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
  try { await Promise.all([document.fonts.load('46px "Baybayin"'), document.fonts.load('700 34px "Rajdhani"')]); } catch (e) {}
  titleBuild(); titleUI();
  TT.on = true; TT.state = "intro";
  let last = performance.now();
  const loop = now => { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (TT.on) titleFrame(dt); };
  requestAnimationFrame(loop);
  $("#title").classList.add("in");
  setTimeout(() => { TT.state = "press"; $("#title").classList.add("ready"); }, 2600);
  $("#screen").addEventListener("pointerdown", e => { if (TT.state === "press") pressStart(); });
}
document.addEventListener("DOMContentLoaded", titleStart);
