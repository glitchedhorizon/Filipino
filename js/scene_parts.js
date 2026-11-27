// ===================== TITLE SCENE PARTS: sky, city, ripples, parapet, grading =====================

// ---------- storm sky: drifting clouds lit orange from the city below ----------
function buildSky(sc) {
  TT.skyU = { uTime: { value: 0 }, uFlash: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: TT.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vDir; uniform float uTime, uFlash;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<6;i++){ v += a*n(p); p = p*2.03 + 3.1; a *= 0.5; } return v; }
      void main(){
        vec3 d = normalize(vDir); float y = d.y;
        vec3 zen = vec3(0.006,0.008,0.016), hor = vec3(0.075,0.05,0.06);
        vec3 col = mix(hor, zen, smoothstep(-0.02, 0.45, y));
        vec2 uv = d.xz / max(y + 0.12, 0.05) * 0.55 + vec2(uTime * 0.012, uTime * 0.004);
        float c = fbm(uv * 1.3); float c2 = fbm(uv * 3.1 + 7.0);
        float cloud = smoothstep(0.42, 0.78, c * 0.75 + c2 * 0.35) * smoothstep(-0.05, 0.12, y);
        vec3 under = mix(vec3(0.42,0.17,0.07), vec3(0.08,0.085,0.11), smoothstep(0.0, 0.35, y));
        col = mix(col, under * (0.55 + c2 * 0.6), cloud * 0.92);
        col += vec3(0.35,0.12,0.05) * exp(-abs(y) * 9.0) * 0.6;
        col += vec3(0.75,0.82,1.0) * uFlash * (0.25 + cloud * 1.6) * smoothstep(-0.1, 0.4, y);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(450, 48, 24), m); dome.renderOrder = -10; sc.add(dome);
  sc.background = null;
}

// ---------- city ----------
function facadeTextures(seed) {
  const W = 128, H = 256, base = document.createElement("canvas"), emi = document.createElement("canvas");
  base.width = emi.width = W; base.height = emi.height = H;
  const b = base.getContext("2d"), e = emi.getContext("2d");
  const tone = ["#11141b", "#141217", "#0f1318", "#16161a"][seed % 4];
  b.fillStyle = tone; b.fillRect(0, 0, W, H); e.fillStyle = "#000"; e.fillRect(0, 0, W, H);
  const cols = 6 + (seed % 3) * 2, rows = 26 + (seed % 2) * 6, cw = W / cols, rh = H / rows;
  // floor slabs and mullions
  b.fillStyle = "rgba(255,255,255,.035)"; for (let y = 0; y < rows; y++) b.fillRect(0, y * rh, W, 1.5);
  b.fillStyle = "rgba(0,0,0,.35)"; for (let x = 0; x <= cols; x++) b.fillRect(x * cw - 1, 0, 2, H);
  const warm = ["#ffb260", "#ffc98a", "#ff9a48", "#ffd9a8"], cool = ["#bfe2ff", "#8ac8ff", "#d8e8ff"];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const px = x * cw + cw * 0.14, py = y * rh + rh * 0.2, w = cw * 0.72, h = rh * 0.62;
    b.fillStyle = "#1c222c"; b.fillRect(px, py, w, h);
    const r = Math.random();
    if (r < 0.13) {
      const c = Math.random() < 0.78 ? warm[(Math.random() * 4) | 0] : cool[(Math.random() * 3) | 0];
      e.globalAlpha = rand(0.35, 1); e.fillStyle = c; e.fillRect(px, py, w, h);
      if (Math.random() < 0.4) { e.globalAlpha = 0.85; e.fillStyle = "#000"; e.fillRect(px, py, w * rand(0.3, 0.6), h); } // curtain
      if (Math.random() < 0.15) { e.globalAlpha = 0.8; e.fillStyle = "#000"; e.fillRect(px + w * 0.4, py + h * 0.3, w * 0.15, h * 0.7); } // a person at the window
    } else if (r < 0.16) { e.globalAlpha = rand(0.2, 0.45); e.fillStyle = "#5a8cff"; e.fillRect(px, py, w, h); } // TV glow
  }
  e.globalAlpha = 1;
  const mk = cv => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
  return [mk(base), mk(emi)];
}
function signTex(lines, fg, bg) {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 192; const c = cv.getContext("2d");
  c.fillStyle = bg; c.fillRect(0, 0, 512, 192);
  c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = '700 70px "Rajdhani", sans-serif'; c.fillText(lines[0], 256, lines[1] ? 72 : 96);
  if (lines[1]) { c.font = '600 34px "Rajdhani", sans-serif'; c.globalAlpha = 0.85; c.fillText(lines[1], 256, 142); }
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}
function buildCity(sc) {
  const sets = [0, 1, 2, 3, 4, 5, 6, 7].map(facadeTextures);
  const mats = sets.map(([m, e]) => new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 1.35, roughness: 0.55, metalness: 0.35 }));
  const roofM = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.8 });
  const metalM = new THREE.MeshStandardMaterial({ color: 0x2a2e36, roughness: 0.5, metalness: 0.7 });
  const red = new THREE.MeshBasicMaterial({ color: 0xff2030 });
  TT.blink = [];
  const signs = [
    [["SINAGNET", "LAGING KONEKTADO"], "#7ad8ff", "#04121c"], [["BABALA", "PIPI SYNDROME — TUMAWAG SA 911"], "#ffffff", "#7a0a14"],
    [["KAPE 24/7", "BUKAS PA KAMI"], "#ffc46a", "#1c0e04"], [["BANGKO SAN LORENZO"], "#d8e6ff", "#0a1430"], [["MANATILI SA BAHAY", "NGAYONG GABI"], "#ffffff", "#5a0a10"],
  ].map(([l, f, b]) => signTex(l, f, b));
  const box = (w, h, d, m, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); (parent || sc).add(o); return o; };
  const layer = (n, zr, hr, detail) => {
    for (let i = 0; i < n; i++) {
      const w = rand(6, 14), d = rand(6, 14), h = rand(hr[0], hr[1]), x = rand(-120, 120), z = rand(zr[0], zr[1]), y0 = -45;
      const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * Math.max(1, Math.round(w / 6)), uv.getY(k) * Math.max(1, Math.round(h / 18)));
      const mat = mats[(Math.random() * mats.length) | 0];
      const b = new THREE.Mesh(g, mat); b.position.set(x, y0 + h / 2, z); sc.add(b);
      let top = y0 + h;
      if (detail && Math.random() < 0.55) { // setback crown
        const w2 = w * rand(0.5, 0.75), d2 = d * rand(0.5, 0.75), h2 = rand(4, 12);
        const g2 = new THREE.BoxGeometry(w2, h2, d2), uv2 = g2.attributes.uv; for (let k = 0; k < uv2.count; k++) uv2.setXY(k, uv2.getX(k) * Math.max(1, Math.round(w2 / 6)), uv2.getY(k));
        const b2 = new THREE.Mesh(g2, mat); b2.position.set(x, top + h2 / 2, z); sc.add(b2); top += h2;
      }
      box(w * 0.98, 0.4, d * 0.98, roofM, x, top + 0.2, z);
      if (detail) {
        if (Math.random() < 0.5) { const t = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 12), metalM); t.position.set(x + rand(-w / 4, w / 4), top + 2.4, z + rand(-d / 4, d / 4)); sc.add(t); }
        for (let k = 0; k < 3; k++) if (Math.random() < 0.5) box(rand(0.8, 1.6), rand(0.6, 1.2), rand(0.8, 1.6), metalM, x + rand(-w / 3, w / 3), top + 0.8, z + rand(-d / 3, d / 3));
        if (Math.random() < 0.45) { const ah = rand(4, 10); box(0.18, ah, 0.18, metalM, x, top + ah / 2, z); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), red); bl.position.set(x, top + ah, z); sc.add(bl); TT.blink.push({ o: bl, p: Math.random() * 6 }); }
        if (Math.random() < 0.18) { // illuminated sign on the facade facing us
          const st = signs[(Math.random() * signs.length) | 0], sw = Math.min(w * 0.9, 12);
          const s = new THREE.Mesh(new THREE.PlaneGeometry(sw, sw * 0.375), new THREE.MeshBasicMaterial({ map: st, toneMapped: false, fog: true }));
          s.position.set(x, y0 + h * rand(0.55, 0.85), z + d / 2 + 0.05); sc.add(s);
        }
      }
    }
  };
  layer(34, [-75, -38], [18, 52], true);
  layer(55, [-140, -75], [35, 95], true);
  layer(80, [-230, -140], [50, 140], false);
  // haze between the layers, glowing orange from the streets
  const hz = document.createElement("canvas"); hz.width = 4; hz.height = 128; const hc = hz.getContext("2d");
  const gr = hc.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,140,70,0)"); gr.addColorStop(0.7, "rgba(255,120,60,.22)"); gr.addColorStop(1, "rgba(255,110,50,.5)");
  hc.fillStyle = gr; hc.fillRect(0, 0, 4, 128);
  const ht = new THREE.CanvasTexture(hz);
  [[-60, 0.6], [-110, 0.8], [-170, 1], [-235, 1]].forEach(([z, a]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(600, 70), new THREE.MeshBasicMaterial({ map: ht, transparent: true, opacity: a, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    p.position.set(0, -30, z); sc.add(p);
  });
}

// ---------- rain ripples: an animated normal map for the wet concrete ----------
function rippleFrames(N, S) {
  N = N || 12; S = S || 128;
  const drops = []; for (let i = 0; i < 9; i++) drops.push([Math.random() * S, Math.random() * S, Math.random(), rand(0.7, 1)]);
  const frames = [];
  for (let f = 0; f < N; f++) {
    const hgt = new Float32Array(S * S);
    for (const [cx, cy, ph, a] of drops) {
      const age = (f / N + ph) % 1, rad = age * S * 0.32, amp = a * (1 - age) * (1 - age);
      const R = Math.ceil(rad + 6);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.sqrt(x * x + y * y), k = d - rad; if (Math.abs(k) > 6) continue;
        const px = ((Math.round(cx + x) % S) + S) % S, py = ((Math.round(cy + y) % S) + S) % S;
        hgt[py * S + px] += amp * Math.cos(k * 0.9) * Math.exp(-k * k / 10);
      }
    }
    const cv = document.createElement("canvas"); cv.width = cv.height = S; const c = cv.getContext("2d"), img = c.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const l = hgt[y * S + ((x - 1 + S) % S)], r = hgt[y * S + ((x + 1) % S)], u = hgt[((y - 1 + S) % S) * S + x], dn = hgt[((y + 1) % S) * S + x];
      let nx = (l - r) * 1.6, ny = (u - dn) * 1.6, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
      const o = (y * S + x) * 4; img.data[o] = (nx * 0.5 + 0.5) * 255; img.data[o + 1] = (ny * 0.5 + 0.5) * 255; img.data[o + 2] = (nz * 0.5 + 0.5) * 255; img.data[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; frames.push(t);
  }
  return frames;
}

// ---------- parapet: concrete with rain streaks, rust bleeding from the rail posts, moss at the base ----------
function parapetTex() {
  const W = 2048, H = 64, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
  c.fillStyle = "#4a4c50"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 20000; i++) { const v = 50 + Math.random() * 40; c.fillStyle = `rgba(${v},${v},${v + 3},.35)`; c.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  for (let i = 0; i < 260; i++) { const x = Math.random() * W, len = rand(10, H); const g = c.createLinearGradient(0, 0, 0, len); g.addColorStop(0, "rgba(10,12,14,.55)"); g.addColorStop(1, "rgba(10,12,14,0)"); c.fillStyle = g; c.fillRect(x, 0, rand(1, 4), len); }
  for (let k = 0; k <= 20; k++) { const x = (k / 20) * W; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(110,52,20,.7)"); g.addColorStop(1, "rgba(110,52,20,0)"); c.fillStyle = g; c.fillRect(x - 3, 0, 7, H * rand(0.5, 1)); }
  const mg = c.createLinearGradient(0, H * 0.7, 0, H); mg.addColorStop(0, "rgba(30,50,25,0)"); mg.addColorStop(1, "rgba(30,55,25,.6)"); c.fillStyle = mg; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(0, 0, W, 3);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
}

// ---------- final grade: lens fringing, ACES tone mapping, sRGB, teal/orange grade ----------
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uExposure: { value: 1.0 }, uCA: { value: 1.0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uExposure, uCA; varying vec2 vUv;
    vec3 aces(vec3 x){ const float a=2.51,b=0.03,c=2.43,d=0.59,e=0.14; return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.0,1.0); }
    void main(){
      vec2 o = (vUv - 0.5) * 0.0035 * uCA * length(vUv - 0.5) * 2.0;
      vec3 col = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
      col = aces(col * uExposure);
      col = pow(col, vec3(1.0 / 2.2));
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, col * vec3(0.86, 1.0, 1.1), (1.0 - smoothstep(0.0, 0.5, l)) * 0.55);
      col += vec3(0.035, 0.012, -0.02) * smoothstep(0.35, 1.0, l);
      col = mix(vec3(l), col, 0.9);
      col = (col - 0.5) * 1.07 + 0.5;
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`,
};
