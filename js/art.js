// Procedural SVG art for Diwa.
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

const HEAD = { blob: [50, 50], quad: [28, 34], biped: [50, 20], bird: [50, 25], serpent: [66, 14], golem: [50, 22], knight: [50, 20], beetle: [50, 32], orb: [50, 30] };

function eyes(x1, y1, x2, y2, col, r) {
  r = r || 4;
  let s = `<ellipse cx="${x1}" cy="${y1}" rx="${r}" ry="${r * 1.2}" fill="#fff"/><circle cx="${x1 + 0.8}" cy="${y1 + 0.6}" r="${r * 0.55}" fill="${col}"/><circle cx="${x1 + 1.8}" cy="${y1 - 1}" r="${r * 0.2}" fill="#fff"/>`;
  if (x2 != null) s += `<ellipse cx="${x2}" cy="${y2}" rx="${r}" ry="${r * 1.2}" fill="#fff"/><circle cx="${x2 + 0.8}" cy="${y2 + 0.6}" r="${r * 0.55}" fill="${col}"/><circle cx="${x2 + 1.8}" cy="${y2 - 1}" r="${r * 0.2}" fill="#fff"/>`;
  return s;
}

function bodySVG(b, c1, c2, eye) {
  const d = shade(c1, -40);
  switch (b) {
    case "blob":
      return `<ellipse cx="50" cy="70" rx="26" ry="22" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <ellipse cx="50" cy="77" rx="15" ry="10" fill="${c2}" opacity=".9"/>
        <ellipse cx="38" cy="90" rx="7" ry="3.5" fill="${d}"/><ellipse cx="62" cy="90" rx="7" ry="3.5" fill="${d}"/>
        ${eyes(41, 64, 59, 64, eye, 4.5)}<path d="M46 74 Q50 77 54 74" stroke="${d}" stroke-width="1.8" fill="none"/>`;
    case "quad":
      return `<rect x="34" y="66" width="7" height="22" rx="3" fill="${d}"/><rect x="62" y="66" width="7" height="22" rx="3" fill="${d}"/>
        <ellipse cx="54" cy="62" rx="27" ry="15" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <ellipse cx="52" cy="68" rx="18" ry="7" fill="${c2}" opacity=".8"/>
        <rect x="42" y="68" width="7" height="22" rx="3" fill="${c1}" stroke="${d}" stroke-width="1.5"/><rect x="70" y="66" width="7" height="22" rx="3" fill="${c1}" stroke="${d}" stroke-width="1.5"/>
        <circle cx="28" cy="46" r="14" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <ellipse cx="18" cy="52" rx="8" ry="6" fill="${c2}"/><circle cx="12" cy="50" r="1.8" fill="${d}"/>
        ${eyes(26, 42, null, null, eye, 4)}`;
    case "biped":
      return `<rect x="38" y="74" width="9" height="17" rx="4" fill="${d}"/><rect x="54" y="74" width="9" height="17" rx="4" fill="${d}"/>
        <ellipse cx="50" cy="62" rx="17" ry="19" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <ellipse cx="50" cy="66" rx="10" ry="12" fill="${c2}" opacity=".85"/>
        <ellipse cx="32" cy="58" rx="5" ry="10" fill="${c1}" stroke="${d}" stroke-width="1.5" transform="rotate(20 32 58)"/>
        <ellipse cx="68" cy="58" rx="5" ry="10" fill="${c1}" stroke="${d}" stroke-width="1.5" transform="rotate(-20 68 58)"/>
        <circle cx="50" cy="34" r="15" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <ellipse cx="50" cy="41" rx="9" ry="5" fill="${c2}"/>
        ${eyes(44, 32, 56, 32, eye, 3.8)}`;
    case "bird":
      return `<path d="M50 55 L8 40 L22 62 L10 66 L40 70 Z" fill="${shade(c1, -15)}" stroke="${d}" stroke-width="1.5"/>
        <path d="M50 55 L92 40 L78 62 L90 66 L60 70 Z" fill="${shade(c1, -15)}" stroke="${d}" stroke-width="1.5"/>
        <path d="M42 76 L50 92 L58 76 Z" fill="${d}"/>
        <ellipse cx="50" cy="60" rx="17" ry="17" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <ellipse cx="50" cy="65" rx="10" ry="11" fill="${c2}"/>
        <circle cx="50" cy="36" r="12" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <path d="M46 40 L50 48 L54 40 Z" fill="#ffb02e" stroke="#b5741a" stroke-width="1"/>
        ${eyes(45, 34, 55, 34, eye, 3.2)}
        <line x1="45" y1="76" x2="43" y2="90" stroke="#b5741a" stroke-width="2"/><line x1="55" y1="76" x2="57" y2="90" stroke="#b5741a" stroke-width="2"/>`;
    case "serpent":
      return `<path d="M18 86 C 4 66, 48 74, 44 54 S 76 34, 64 20" stroke="${d}" stroke-width="18" fill="none" stroke-linecap="round"/>
        <path d="M18 86 C 4 66, 48 74, 44 54 S 76 34, 64 20" stroke="${c1}" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M18 86 C 4 66, 48 74, 44 54 S 76 34, 64 20" stroke="${c2}" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="3 4"/>
        <ellipse cx="66" cy="18" rx="13" ry="10" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <ellipse cx="76" cy="21" rx="6" ry="4" fill="${c2}"/>
        ${eyes(64, 15, null, null, eye, 3.5)}`;
    case "golem":
      return `<rect x="34" y="76" width="12" height="15" rx="2" fill="${d}"/><rect x="54" y="76" width="12" height="15" rx="2" fill="${d}"/>
        <rect x="18" y="46" width="12" height="30" rx="5" fill="${c1}" stroke="${d}" stroke-width="1.5"/><rect x="70" y="46" width="12" height="30" rx="5" fill="${c1}" stroke="${d}" stroke-width="1.5"/>
        <rect x="29" y="42" width="42" height="38" rx="7" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <rect x="36" y="52" width="14" height="10" rx="3" fill="${c2}" opacity=".85"/><rect x="54" y="62" width="10" height="9" rx="3" fill="${c2}" opacity=".7"/>
        <rect x="37" y="20" width="26" height="23" rx="5" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <rect x="41" y="28" width="7" height="4" rx="1" fill="${eye}"/><rect x="52" y="28" width="7" height="4" rx="1" fill="${eye}"/>`;
    case "knight":
      return `<rect x="39" y="74" width="9" height="17" rx="3" fill="${d}"/><rect x="53" y="74" width="9" height="17" rx="3" fill="${d}"/>
        <path d="M33 46 L67 46 L63 78 L37 78 Z" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <path d="M42 50 L58 50 L56 66 L44 66 Z" fill="${c2}" opacity=".85"/>
        <ellipse cx="30" cy="58" rx="5" ry="11" fill="${c1}" stroke="${d}" stroke-width="1.5"/><ellipse cx="70" cy="58" rx="5" ry="11" fill="${c1}" stroke="${d}" stroke-width="1.5"/>
        <path d="M37 22 Q50 8 63 22 L63 40 Q50 48 37 40 Z" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <rect x="41" y="28" width="18" height="6" rx="3" fill="#1a1a2a"/>
        <circle cx="46" cy="31" r="1.8" fill="${eye}"/><circle cx="54" cy="31" r="1.8" fill="${eye}"/>`;
    case "beetle":
      return `<g stroke="${d}" stroke-width="2.5"><line x1="30" y1="62" x2="16" y2="72"/><line x1="30" y1="70" x2="18" y2="84"/><line x1="70" y1="62" x2="84" y2="72"/><line x1="70" y1="70" x2="82" y2="84"/><line x1="40" y1="78" x2="36" y2="90"/><line x1="60" y1="78" x2="64" y2="90"/></g>
        <ellipse cx="50" cy="64" rx="25" ry="20" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <line x1="50" y1="46" x2="50" y2="84" stroke="${d}" stroke-width="2"/>
        <circle cx="42" cy="62" r="4" fill="${c2}" opacity=".7"/><circle cx="58" cy="68" r="4" fill="${c2}" opacity=".7"/>
        <circle cx="50" cy="42" r="11" fill="${c2}" stroke="${d}" stroke-width="2"/>
        ${eyes(45, 41, 55, 41, eye, 3)}`;
    case "orb":
      return `<circle cx="50" cy="56" r="25" fill="${c1}" stroke="${d}" stroke-width="2"/>
        <circle cx="50" cy="56" r="17" fill="${c2}" opacity=".35"/>
        <ellipse cx="50" cy="54" rx="9" ry="11" fill="#fff"/><circle cx="51" cy="55" r="5.5" fill="${eye}"/><circle cx="53" cy="52" r="1.6" fill="#fff"/>
        <ellipse cx="40" cy="44" rx="5" ry="3" fill="#fff" opacity=".35"/>`;
  }
  return "";
}

function featSVG(f, b, c1, c2, stage) {
  const [hx, hy] = HEAD[b];
  const d = shade(c1, -50);
  switch (f) {
    case "crest": return `<path d="M${hx - 6} ${hy - 6} Q${hx - 4} ${hy - 22} ${hx} ${hy - 12} Q${hx + 3} ${hy - 26} ${hx + 6} ${hy - 8} Q${hx + 10} ${hy - 18} ${hx + 9} ${hy - 4} Z" fill="#ffb02e" stroke="#e05a1e" stroke-width="1.2"/>`;
    case "horns": return `<path d="M${hx - 8} ${hy - 6} Q${hx - 18} ${hy - 18} ${hx - 14} ${hy - 26} Q${hx - 8} ${hy - 14} ${hx - 3} ${hy - 9} Z" fill="${c2}" stroke="${d}" stroke-width="1.2"/>
      <path d="M${hx + 8} ${hy - 6} Q${hx + 18} ${hy - 18} ${hx + 14} ${hy - 26} Q${hx + 8} ${hy - 14} ${hx + 3} ${hy - 9} Z" fill="${c2}" stroke="${d}" stroke-width="1.2"/>`;
    case "horn1": return `<path d="M${hx - 3} ${hy - 8} Q${hx} ${hy - 30} ${hx + 8} ${hy - 26} Q${hx + 3} ${hy - 16} ${hx + 4} ${hy - 8} Z" fill="${c2}" stroke="${d}" stroke-width="1.2"/>`;
    case "ears": return `<path d="M${hx - 10} ${hy - 4} L${hx - 12} ${hy - 20} L${hx - 2} ${hy - 9} Z" fill="${c1}" stroke="${d}" stroke-width="1.5"/><path d="M${hx + 2} ${hy - 9} L${hx + 10} ${hy - 22} L${hx + 11} ${hy - 4} Z" fill="${c1}" stroke="${d}" stroke-width="1.5"/>`;
    case "halo": return `<ellipse cx="${hx}" cy="${hy - 22}" rx="13" ry="4" fill="none" stroke="#ffe066" stroke-width="2.5"/>`;
    case "crown": return `<path d="M${hx - 10} ${hy - 10} L${hx - 10} ${hy - 22} L${hx - 5} ${hy - 15} L${hx} ${hy - 24} L${hx + 5} ${hy - 15} L${hx + 10} ${hy - 22} L${hx + 10} ${hy - 10} Z" fill="#ffd23f" stroke="#b8860b" stroke-width="1.2"/>`;
    case "leaf": return `<path d="M${hx} ${hy - 6} Q${hx - 14} ${hy - 20} ${hx - 2} ${hy - 26} Q${hx + 2} ${hy - 16} ${hx} ${hy - 6} Z" fill="#5cc45a" stroke="#2f7a2e" stroke-width="1.2"/><path d="M${hx} ${hy - 6} Q${hx + 14} ${hy - 16} ${hx + 8} ${hy - 24} Q${hx + 3} ${hy - 14} ${hx} ${hy - 6} Z" fill="#7bd86a" stroke="#2f7a2e" stroke-width="1.2"/>`;
    case "drop": return `<path d="M50 30 Q42 44 50 48 Q58 44 50 30 Z" fill="#c6e6ff" stroke="#3b8de0" stroke-width="1.5"/>`;
    case "fluff": return `<circle cx="34" cy="54" r="8" fill="#fff" opacity=".9"/><circle cx="66" cy="54" r="8" fill="#fff" opacity=".9"/><circle cx="50" cy="48" r="9" fill="#fff" opacity=".9"/>`;
    case "tail":
      if (b === "quad") return `<path d="M80 58 Q96 48 92 30 Q88 44 78 52" fill="${c1}" stroke="${d}" stroke-width="1.5"/><circle cx="92" cy="30" r="4" fill="${c2}"/>`;
      return `<path d="M64 76 Q86 80 90 64 Q82 74 64 70" fill="${c1}" stroke="${d}" stroke-width="1.5"/>`;
    case "spikes":
      if (b === "serpent") return `<g fill="${c2}" stroke="${d}" stroke-width="1"><path d="M40 52 L36 42 L46 48Z"/><path d="M52 40 L52 30 L58 38Z"/><path d="M14 74 L4 70 L12 80Z"/></g>`;
      return `<g fill="${c2}" stroke="${d}" stroke-width="1"><path d="M44 48 L48 36 L52 48Z"/><path d="M54 48 L60 36 L62 49Z"/><path d="M64 50 L72 40 L72 52Z"/></g>`;
    case "wings": return `<path d="M40 52 Q14 22 6 40 Q18 40 20 52 Q12 54 14 62 Q26 56 40 62 Z" fill="${shade(c2, -20)}" stroke="${d}" stroke-width="1.5" opacity=".95"/><path d="M60 52 Q86 22 94 40 Q82 40 80 52 Q88 54 86 62 Q74 56 60 62 Z" fill="${shade(c2, -20)}" stroke="${d}" stroke-width="1.5" opacity=".95"/>`;
    case "fin": return `<path d="M48 48 Q56 30 66 46 Z" fill="${c2}" stroke="${d}" stroke-width="1.2"/>`;
    case "shell": return `<path d="M30 60 Q50 30 70 60" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M36 64 Q50 42 64 64" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>`;
    case "cloud": return `<g fill="#fff" opacity=".8"><circle cx="26" cy="40" r="8"/><circle cx="34" cy="36" r="9"/><circle cx="74" cy="40" r="8"/><circle cx="66" cy="34" r="9"/></g>`;
    case "bolt": return `<path d="M78 20 L70 36 L77 36 L68 54 L84 32 L76 32 L82 20 Z" fill="#ffe44a" stroke="#c99a00" stroke-width="1"/>`;
    case "stripes": return `<g stroke="#2b1a12" stroke-width="2.5" fill="none"><path d="M48 50 Q46 58 50 64"/><path d="M58 49 Q56 57 60 63"/><path d="M68 51 Q66 58 70 63"/></g>`;
    case "roots": return `<g stroke="#4a3520" stroke-width="3" fill="none"><path d="M36 90 Q28 94 22 92"/><path d="M64 90 Q72 94 80 91"/><path d="M50 82 Q50 92 46 96"/></g>`;
    case "shield": return `<path d="M64 52 Q80 50 82 58 Q80 76 70 82 Q62 74 62 58 Z" fill="#fff" stroke="${d}" stroke-width="1.5"/><circle cx="72" cy="64" r="4" fill="${c1}"/>`;
    case "spear": return `<line x1="24" y1="88" x2="24" y2="22" stroke="#8a6a45" stroke-width="2.5"/><path d="M20 24 L24 10 L28 24 Z" fill="#e8eef5" stroke="#8899aa" stroke-width="1"/>`;
    case "cape": return `<path d="M34 46 Q24 70 30 90 L70 90 Q76 70 66 46 Z" fill="#c22a3a" opacity=".85"/>`;
    case "rings": return `<ellipse cx="50" cy="56" rx="38" ry="8" fill="none" stroke="${c2}" stroke-width="2" opacity=".8" transform="rotate(-15 50 56)"/>`;
    case "mask": return `<path d="M${hx - 12} ${hy + (b === "orb" ? 20 : b === "golem" ? 6 : 8)} L${hx + 12} ${hy + (b === "orb" ? 20 : b === "golem" ? 6 : 8)}" stroke="#111" stroke-width="3" opacity=".85"/>`;
  }
  return "";
}

function creatureSVG(spId, opts) {
  opts = opts || {};
  const sp = SPECIES[spId];
  const a = sp.art;
  const eye = a.eye || "#1a1a2e";
  const scale = [0, 0.8, 0.88, 0.94, 1, 1][sp.stage];
  const back = ["aura", "wings", "cape", "cloud", "rings", "spear"];
  const feats = a.feats || [];
  let pre = "", post = "", glitch = "";
  if (feats.includes("aura") || a.gising) {
    const col = a.gising ? "#ff3df0" : "#ffe066";
    pre += `<circle cx="50" cy="56" r="44" fill="url(#aura${a.gising ? "G" : "Y"})"/>`;
  }
  for (const f of feats) {
    if (f === "aura" || f === "glitch") continue;
    if (back.includes(f) && !(f === "rings")) pre += featSVG(f, a.body, a.c1, a.c2, sp.stage);
    else post += featSVG(f, a.body, a.c1, a.c2, sp.stage);
  }
  if (feats.includes("glitch")) {
    const seed = spId.length * 7;
    for (let i = 0; i < 7; i++) {
      const x = 15 + ((seed * (i + 3) * 37) % 70), y = 20 + ((seed * (i + 5) * 53) % 65);
      glitch += `<rect x="${x}" y="${y}" width="${4 + (i % 3) * 3}" height="3" fill="${i % 2 ? "#ff2a8a" : "#2affe8"}" opacity=".75"/>`;
    }
  }
  let gisingMark = "";
  if (a.gising) gisingMark = `<path d="M50 6 L54 14 L50 12 L46 14 Z" fill="#ff3df0"/><text x="50" y="99" text-anchor="middle" font-size="7" fill="#ff7bf5" font-weight="700">GISING</text>`;
  const filter = opts.corrupt ? ` filter="url(#corrupt)"` : "";
  return `<svg viewBox="0 0 100 100" class="diwa-svg${opts.cls ? " " + opts.cls : ""}" aria-label="${sp.name}">
    <defs>
      <radialGradient id="auraY"><stop offset="0" stop-color="#ffe066" stop-opacity=".55"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient>
      <radialGradient id="auraG"><stop offset="0" stop-color="#ff3df0" stop-opacity=".5"/><stop offset="1" stop-color="#7a2aff" stop-opacity="0"/></radialGradient>
      <filter id="corrupt"><feColorMatrix type="saturate" values="0.15"/></filter>
    </defs>
    <ellipse cx="50" cy="93" rx="${22 * scale + 6}" ry="4" fill="#000" opacity=".25"/>
    <g transform="translate(50 92) scale(${scale}) translate(-50 -92)"${filter}>${pre}${bodySVG(a.body, a.c1, a.c2, eye)}${post}${glitch}</g>${gisingMark}
  </svg>`;
}

function eggSVG(col, col2) {
  return `<svg viewBox="0 0 100 100" class="diwa-svg"><ellipse cx="50" cy="93" rx="20" ry="4" fill="#000" opacity=".25"/>
    <path d="M50 14 C 28 14, 22 50, 24 66 C 26 84, 40 92, 50 92 C 60 92, 74 84, 76 66 C 78 50, 72 14, 50 14 Z" fill="${col}" stroke="${shade(col, -50)}" stroke-width="2"/>
    <path d="M28 54 L38 48 L46 56 L56 46 L64 54 L74 48" stroke="${col2}" stroke-width="4" fill="none" stroke-linejoin="round"/>
    <circle cx="40" cy="70" r="5" fill="${col2}" opacity=".7"/><circle cx="60" cy="74" r="4" fill="${col2}" opacity=".7"/><ellipse cx="40" cy="30" rx="5" ry="8" fill="#fff" opacity=".35"/></svg>`;
}
