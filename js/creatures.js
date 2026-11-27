// ===== Diwa species (original creatures) =====
// Stages: 1 Binhi (baby) · 2 Usbong (rookie) · 3 Sanga (champion) · 4 Puno (ultimate) · 5 Bathala (mega)
// Attributes (triangle): araw > buwan > bituin > araw ; malaya = neutral
// Elements: apoy > hangin > lupa > kidlat > tubig > apoy ; liwanag <-> dilim
const STAGES = ["", "Binhi", "Usbong", "Sanga", "Puno", "Bathala"];
const STAGE_EN = ["", "Baby", "Rookie", "Champion", "Ultimate", "Mega"];
const STAGE_CAP = [0, 15, 25, 40, 55, 75];
const STAGE_MEM = [0, 2, 4, 7, 11, 16];
const STAGE_TOTAL = [0, 36, 56, 76, 96, 118];

const ATTR = {
  araw:   { name: "Araw",   en: "Sun",   icon: "☀", beats: "buwan" },
  buwan:  { name: "Buwan",  en: "Moon",  icon: "☾", beats: "bituin" },
  bituin: { name: "Bituin", en: "Star",  icon: "★", beats: "araw" },
  malaya: { name: "Malaya", en: "Free",  icon: "◇", beats: null },
};
const ELEM = {
  apoy:    { name: "Apoy",    en: "Fire",      color: "#ff6a3d", beats: ["hangin"] },
  hangin:  { name: "Hangin",  en: "Wind",      color: "#7be0c3", beats: ["lupa"] },
  lupa:    { name: "Lupa",    en: "Earth",     color: "#c89a5a", beats: ["kidlat"] },
  kidlat:  { name: "Kidlat",  en: "Lightning", color: "#ffd84a", beats: ["tubig"] },
  tubig:   { name: "Tubig",   en: "Water",     color: "#4aa8ff", beats: ["apoy"] },
  liwanag: { name: "Liwanag", en: "Light",     color: "#fff1a8", beats: ["dilim"] },
  dilim:   { name: "Dilim",   en: "Dark",      color: "#b36bff", beats: ["liwanag"] },
  wala:    { name: "—",       en: "Neutral",   color: "#ccc",    beats: [] },
};

// Requirements to evolve INTO a given stage: level, words mastered (wika), bond (pagsasama)
const EVO_REQ = { 2: { lvl: 8, wika: 0, bond: 0 }, 3: { lvl: 16, wika: 10, bond: 4 }, 4: { lvl: 28, wika: 30, bond: 15 }, 5: { lvl: 42, wika: 60, bond: 35 } };
// Awakening (Gising) — sideways change into an awakened variant
const GISING_REQ = { 3: { lvl: 20, wika: 18, bond: 12 }, 4: { lvl: 34, wika: 40, bond: 25 }, 5: { lvl: 50, wika: 75, bond: 45 } };

const SPECIES = {};
function mk(id, name, stage, attr, el, bias, art, evo, fil, en, extra) {
  const t = STAGE_TOTAL[stage];
  const base = {};
  for (const k of ["hp", "sp", "atk", "def", "int", "res", "spd"]) base[k] = Math.round(t * ((bias && bias[k]) || 1));
  SPECIES[id] = Object.assign({ id, name, stage, attr, el, base, art, evo: evo || [], fil, en, mem: STAGE_MEM[stage] }, extra || {});
}

// ---------- Binhi (Baby) ----------
mk("pitik", "Pitik", 1, "araw", "apoy", { atk: 1.1, spd: 1.1 }, { body: "blob", c1: "#ff8a4c", c2: "#ffd59e", feats: ["crest"] },
  ["siklab", "liwayway"], "Maliit na kislap na laging masaya.", "A tiny spark that's always happy.");
mk("patak", "Patak", 1, "buwan", "tubig", { int: 1.1, res: 1.1 }, { body: "blob", c1: "#4aa8ff", c2: "#c6e6ff", feats: ["drop"] },
  ["alonik", "kabibe"], "Isang patak ng ulan na may puso.", "A raindrop with a heart.");
mk("bulak", "Bulak", 1, "bituin", "hangin", { spd: 1.2, def: 0.9 }, { body: "blob", c1: "#e9f3ff", c2: "#9fd8ff", feats: ["fluff"] },
  ["pakpak", "ulapin"], "Malambot na parang bulak. Lumulutang sa hangin.", "Soft as cotton. Floats on the wind.");
mk("butil", "Butil", 1, "araw", "lupa", { def: 1.2, spd: 0.85 }, { body: "blob", c1: "#9bc46a", c2: "#e9d9a6", feats: ["leaf"] },
  ["ugatin", "kidlatik"], "Butil na may pangarap maging puno.", "A seed that dreams of becoming a tree.");
mk("bura", "Bura", 1, "buwan", "dilim", { int: 1.1, hp: 1.1 }, { body: "blob", c1: "#5a4a7a", c2: "#a38fd1", feats: ["glitch"], eye: "#ff4a7a" },
  ["ligaw"], "Isang pambura na naging buhay. Gutom sa salita.", "An eraser come to life. Hungry for words.");

// ---------- Usbong (Rookie) ----------
mk("siklab", "Siklab", 2, "araw", "apoy", { atk: 1.2, def: 0.9 }, { body: "biped", c1: "#ff7a3a", c2: "#ffd59e", feats: ["crest", "tail"] },
  ["lagablab", "bagatigre"], "Maliit na butiking apoy. Matapang kahit maliit.", "A little fire lizard. Brave though small.");
mk("liwayway", "Liwayway", 2, "araw", "liwanag", { int: 1.15, spd: 1.1, def: 0.9 }, { body: "quad", c1: "#ffe08a", c2: "#fff7d6", feats: ["ears", "tail"] },
  ["silahis", "lagablab"], "Soro ng bukang-liwayway. Kumikinang ang buntot.", "A dawn fox with a glowing tail.");
mk("alonik", "Alonik", 2, "buwan", "tubig", { hp: 1.15, def: 1.05 }, { body: "quad", c1: "#3b8de0", c2: "#bfe1ff", feats: ["fin"] },
  ["alonbuwaya"], "Mapaglarong Diwa ng alon.", "A playful wave Diwa.");
mk("kabibe", "Kabibe", 2, "buwan", "tubig", { def: 1.25, spd: 0.85 }, { body: "beetle", c1: "#f2a7c3", c2: "#fff0f5", feats: ["shell"] },
  ["perlas"], "Nakatira sa kabibe. Mahiyain pero matigas.", "Lives in a shell. Shy but tough.");
mk("pakpak", "Pakpak", 2, "bituin", "hangin", { spd: 1.25, hp: 0.9 }, { body: "bird", c1: "#7fd3ff", c2: "#ffffff", feats: [] },
  ["banoy"], "Ibong mabilis lumipad.", "A fast-flying bird.");
mk("ulapin", "Ulapin", 2, "bituin", "hangin", { int: 1.2, atk: 0.9 }, { body: "orb", c1: "#dfe8f5", c2: "#9fb7d9", feats: ["cloud"] },
  ["unos"], "Munting ulap na umiiyak ng ulan.", "A little cloud that cries rain.");
mk("ugatin", "Ugatin", 2, "araw", "lupa", { def: 1.2, hp: 1.1, spd: 0.8 }, { body: "golem", c1: "#8a6a45", c2: "#9bc46a", feats: ["leaf"] },
  ["balete"], "Gawa sa ugat at bato.", "Made of roots and stone.");
mk("kidlatik", "Kidlatik", 2, "bituin", "kidlat", { spd: 1.15, int: 1.1 }, { body: "beetle", c1: "#ffd84a", c2: "#3a3a3a", feats: ["horn1", "bolt"] },
  ["kulog"], "Salagubang na may kuryente.", "A beetle full of electricity.");
mk("ligaw", "Ligaw", 2, "buwan", "dilim", { atk: 1.1, int: 1.1 }, { body: "quad", c1: "#3d3358", c2: "#8b6fd1", feats: ["ears", "glitch", "tail"], eye: "#ff4a7a" },
  ["sira"], "Isang nawawalang Diwa na nakalimot ng pangalan.", "A lost Diwa who forgot its own name.");

// ---------- Sanga (Champion) ----------
mk("lagablab", "Lagablab", 3, "araw", "apoy", { atk: 1.2, hp: 1.05 }, { body: "quad", c1: "#e8452c", c2: "#ffb35a", feats: ["horns", "spikes", "tail", "crest"] },
  ["bulkan"], "Dragong apoy na may pusong mainit.", "A fire dragon with a warm heart.");
mk("bagatigre", "Bagatigre", 3, "araw", "apoy", { spd: 1.25, atk: 1.1, def: 0.85 }, { body: "quad", c1: "#ff9a2a", c2: "#2b1a12", feats: ["ears", "stripes", "tail"] },
  ["bulkan", "sinaghari"], "Tigreng gawa sa baga.", "A tiger made of embers.");
mk("silahis", "Silahis", 3, "araw", "liwanag", { int: 1.2, spd: 1.1 }, { body: "quad", c1: "#fff2b0", c2: "#ffd23f", feats: ["ears", "halo", "tail"] },
  ["sinaghari"], "Lobo ng sinag ng araw.", "A wolf of sunbeams.");
mk("alonbuwaya", "Alonbuwaya", 3, "buwan", "tubig", { hp: 1.2, atk: 1.1, spd: 0.9 }, { body: "serpent", c1: "#2a6fb8", c2: "#9fd0ff", feats: ["spikes"] },
  ["habagat"], "Buwaya ng alon. Tahimik pero delikado.", "A wave crocodile. Quiet but dangerous.");
mk("perlas", "Perlas", 3, "buwan", "tubig", { def: 1.25, res: 1.15, spd: 0.85 }, { body: "knight", c1: "#f5c6da", c2: "#ffffff", feats: ["shield"] },
  ["kawaldagat"], "Kawal na may baluting perlas.", "A knight in pearl armor.");
mk("banoy", "Banoy", 3, "bituin", "hangin", { spd: 1.25, atk: 1.1 }, { body: "bird", c1: "#7a5a3a", c2: "#f2e6d0", feats: ["crest"] },
  ["haribon"], "Agila ng bundok. Matalas ang mata.", "A mountain eagle with sharp eyes.");
mk("unos", "Unos", 3, "bituin", "hangin", { int: 1.25, def: 0.9 }, { body: "serpent", c1: "#8fa6c9", c2: "#e3ecf8", feats: ["cloud", "bolt"] },
  ["bagyo"], "Ahas ng bagyo.", "A storm serpent.");
mk("balete", "Balete", 3, "araw", "lupa", { hp: 1.25, def: 1.15, spd: 0.75 }, { body: "golem", c1: "#6b4f32", c2: "#4f8a3a", feats: ["leaf", "roots"] },
  ["kapre"], "Punong naglalakad. Matanda at matalino.", "A walking tree. Old and wise.");
mk("kulog", "Kulog", 3, "bituin", "kidlat", { int: 1.2, spd: 1.1 }, { body: "beetle", c1: "#ffc93a", c2: "#2a2a2a", feats: ["horn1", "bolt", "wings"] },
  ["kidlathari"], "Salagubang ng kulog.", "A thunder beetle.");
mk("sira", "Sira", 3, "buwan", "dilim", { atk: 1.2, int: 1.1, def: 0.9 }, { body: "biped", c1: "#2e2645", c2: "#7d5cc4", feats: ["glitch", "horns", "tail", "mask"], eye: "#ff3a6a" },
  ["kalawang"], "Sirang datos na naging halimaw.", "Broken data turned into a monster.");

// ---------- Puno (Ultimate) ----------
mk("bulkan", "Bulkan", 4, "araw", "apoy", { atk: 1.25, hp: 1.1, spd: 0.9 }, { body: "quad", c1: "#c22a1e", c2: "#ff9a3a", feats: ["horns", "spikes", "wings", "tail", "crest"] },
  ["apolaki"], "Dragong bulkan. Lumilindol kapag galit.", "A volcano dragon. The ground shakes when it's angry.");
mk("sinaghari", "Sinag Hari", 4, "araw", "liwanag", { int: 1.2, res: 1.1, atk: 1.05 }, { body: "knight", c1: "#ffe27a", c2: "#ffffff", feats: ["halo", "cape", "spear"] },
  ["apolaki"], "Haring kabalyero ng sinag.", "A knight-king of light.");
mk("habagat", "Habagat", 4, "buwan", "tubig", { int: 1.2, hp: 1.15 }, { body: "serpent", c1: "#1f5aa3", c2: "#8fd0ff", feats: ["spikes", "horns", "fin"] },
  ["bakunawa"], "Ahas ng tag-ulan.", "A serpent of the monsoon.");
mk("kawaldagat", "Kawal Dagat", 4, "buwan", "tubig", { def: 1.3, res: 1.2, spd: 0.8 }, { body: "knight", c1: "#6fa8dc", c2: "#e8f4ff", feats: ["shield", "spear", "cape"] },
  ["bakunawa"], "Bantay ng karagatan.", "Guardian of the sea.");
mk("haribon", "Haribon", 4, "bituin", "hangin", { spd: 1.3, atk: 1.15, def: 0.9 }, { body: "bird", c1: "#6b4a2a", c2: "#f5ead6", feats: ["crest", "crown"] },
  ["minokawa"], "Hari ng mga ibon.", "King of the birds.");
mk("bagyo", "Bagyo", 4, "bituin", "hangin", { int: 1.3, spd: 1.05 }, { body: "orb", c1: "#5c6f8f", c2: "#cfe0f5", feats: ["cloud", "bolt", "rings"] },
  ["amihan"], "Ang bagyo mismo, may mata sa gitna.", "The storm itself, with an eye at its center.");
mk("kapre", "Kapre", 4, "araw", "lupa", { hp: 1.3, atk: 1.15, spd: 0.75 }, { body: "golem", c1: "#4a3520", c2: "#3f7a2e", feats: ["leaf", "roots", "horns"] },
  ["lakanbundok"], "Higanteng tagapagbantay ng gubat.", "A giant guardian of the forest.");
mk("kidlathari", "Kidlat Hari", 4, "bituin", "kidlat", { int: 1.25, spd: 1.15 }, { body: "biped", c1: "#ffcf2a", c2: "#3a2a5a", feats: ["bolt", "crown", "wings", "tail"] },
  ["lakanbundok", "amihan"], "Hari ng kidlat.", "King of lightning.");
mk("kalawang", "Kalawang", 4, "buwan", "dilim", { atk: 1.2, def: 1.15, int: 1.1 }, { body: "golem", c1: "#6e3a2a", c2: "#5b3f8c", feats: ["glitch", "horns", "mask"], eye: "#ff3a6a" },
  ["laho"], "Kinakalawang na makina ng pagbura.", "A rusting machine of erasure.");

// ---------- Bathala (Mega) ----------
mk("apolaki", "Apolaki", 5, "araw", "liwanag", { atk: 1.2, int: 1.2, hp: 1.1 }, { body: "knight", c1: "#ffcc33", c2: "#ff6a3d", feats: ["halo", "wings", "crown", "spear", "aura"] },
  [], "Diwa ng araw at digmaan. Maalamat.", "Diwa of the sun and of battle. Legendary.");
mk("bakunawa", "Bakunawa", 5, "buwan", "tubig", { hp: 1.25, int: 1.2, atk: 1.1 }, { body: "serpent", c1: "#143f7a", c2: "#c8e6ff", feats: ["horns", "spikes", "fin", "crown", "aura"] },
  [], "Dambuhalang ahas na kumakain ng buwan.", "A giant serpent that swallows the moon.");
mk("minokawa", "Minokawa", 5, "bituin", "hangin", { spd: 1.35, atk: 1.2 }, { body: "bird", c1: "#c9a227", c2: "#fff6d6", feats: ["crest", "crown", "aura", "halo"] },
  [], "Ibong kasinlaki ng isla. Salamin ang mga pakpak.", "A bird as large as an island, with mirror wings.");
mk("amihan", "Amihan", 5, "bituin", "hangin", { int: 1.35, res: 1.15 }, { body: "bird", c1: "#bfefff", c2: "#ffffff", feats: ["halo", "aura", "cloud"] },
  [], "Ang malamig na hangin ng amihan.", "The cool northeast wind given form.");
mk("lakanbundok", "Lakan Bundok", 5, "araw", "lupa", { hp: 1.35, def: 1.25, atk: 1.15, spd: 0.75 }, { body: "golem", c1: "#5a4632", c2: "#4f9a3a", feats: ["crown", "roots", "leaf", "aura", "horns"] },
  [], "Panginoon ng bundok.", "Lord of the mountain.");
mk("laho", "Laho", 5, "buwan", "dilim", { int: 1.3, atk: 1.2, spd: 1.05 }, { body: "orb", c1: "#1a1030", c2: "#9a6aff", feats: ["glitch", "rings", "aura", "mask"], eye: "#ff2a5a" },
  [], "Ang Diwang naglalaho. Walang anino.", "The vanishing Diwa. It has no shadow.");
mk("tinig", "Tinig", 5, "malaya", "liwanag", { int: 1.3, res: 1.2, spd: 1.15, hp: 1.1 }, { body: "orb", c1: "#ffffff", c2: "#ffd84a", feats: ["halo", "aura", "rings", "wings"] },
  [], "Ang tinig ng lahat ng salitang naaalala.", "The voice of every word remembered.");

// Boss-only
mk("pipi", "Ang Pipi", 5, "malaya", "dilim", { hp: 1.3, int: 1.3, res: 1.2 }, { body: "orb", c1: "#0a0a12", c2: "#555566", feats: ["glitch", "rings", "mask", "aura"], eye: "#ffffff" },
  [], "Walang bibig. Walang salita. Walang kasama.", "No mouth. No words. No one.", { boss: true });

// ---------- Gising (Awakened) variants: auto-generated ----------
// Every Sanga/Puno/Bathala form (except bosses/Tinig) has an awakened twin.
const GISING_FEATS = ["aura", "spikes"];
for (const id of Object.keys(SPECIES)) {
  const s = SPECIES[id];
  if (s.stage < 3 || s.boss || id === "tinig") continue;
  const gid = id + "_g";
  const base = {};
  for (const k in s.base) base[k] = Math.round(s.base[k] * 1.12);
  const feats = s.art.feats.slice();
  for (const f of GISING_FEATS) if (!feats.includes(f)) feats.push(f);
  SPECIES[gid] = Object.assign({}, s, {
    id: gid, name: s.name + " Gising", base, gising: true, baseForm: id,
    art: Object.assign({}, s.art, { feats, gising: true }),
    evo: s.evo.map(e => e + "_g"),
    fil: "Gising na anyo ng " + s.name + ". " + s.fil,
    en: "The awakened form of " + s.name + ". " + s.en,
  });
}

// Pre-evolution map (for de-evolution)
const PREV = {};
for (const id in SPECIES) for (const to of SPECIES[id].evo) (PREV[to] = PREV[to] || []).push(id);

// ===== Skills =====
const SKILLS = {
  atake: { name: "Atake", en: "Attack", el: "wala", pow: 35, sp: 0, kind: "phys", tgt: "one" },
};
const SKILL_TREE = {
  apoy:    [["ningas", "Ningas", "Ember", 40], ["lagablabs", "Lagablab", "Blaze", 65], ["ulanapoy", "Ulan ng Apoy", "Fire Rain", 55, "all"], ["pagsabog", "Pagsabog", "Eruption", 105]],
  tubig:   [["wisik", "Wisik", "Splash", 40], ["alon", "Alon", "Wave", 65], ["ulan", "Ulan", "Rainstorm", 55, "all"], ["daluyong", "Daluyong", "Tsunami", 105]],
  hangin:  [["ihip", "Ihip", "Gust", 40], ["buhawi", "Buhawi", "Tornado", 65], ["hampas", "Hampas Hangin", "Wind Lash", 55, "all"], ["unoss", "Unos", "Tempest", 105]],
  lupa:    [["bato", "Bato", "Rock", 40], ["ugathampas", "Hampas Ugat", "Root Lash", 65], ["lindol", "Lindol", "Earthquake", 55, "all"], ["guho", "Pagguho", "Landslide", 105]],
  kidlat:  [["kislap", "Kislap", "Spark", 40], ["kuryente", "Kuryente", "Current", 65], ["kulogs", "Kulog", "Thunder", 55, "all"], ["dagundong", "Dagundong", "Thunderclap", 105]],
  liwanag: [["sinag", "Sinag", "Ray", 40], ["talim", "Talim ng Liwanag", "Light Blade", 65], ["bukang", "Bukang-liwayway", "Daybreak", 55, "all"], ["silakbo", "Silakbo ng Araw", "Solar Burst", 105]],
  dilim:   [["anino", "Anino", "Shadow", 40], ["pagbura", "Pagbura", "Erase", 65], ["katahimikan", "Katahimikan", "Silence", 55, "all"], ["paglaho", "Paglaho", "Vanish", 105]],
};
const PHYS_EL = { apoy: 1, lupa: 1, hangin: 1 };
for (const el in SKILL_TREE) SKILL_TREE[el].forEach((s, i) => {
  SKILLS[s[0]] = { name: s[1], en: s[2], el, pow: s[3], sp: [4, 8, 14, 20][i], kind: PHYS_EL[el] ? "phys" : "mag", tgt: s[4] || "one" };
});
Object.assign(SKILLS, {
  lunas:    { name: "Lunas", en: "Heal", el: "wala", pow: 0, sp: 9, kind: "heal", tgt: "ally", heal: 0.35 },
  lunasall: { name: "Lunas Lahat", en: "Heal All", el: "wala", pow: 0, sp: 22, kind: "heal", tgt: "allies", heal: 0.3 },
  tapang:   { name: "Tapang", en: "Courage (ATK up)", el: "wala", pow: 0, sp: 8, kind: "buff", tgt: "self", buff: "atk" },
  kalasag:  { name: "Kalasag", en: "Shield (DEF up)", el: "wala", pow: 0, sp: 8, kind: "buff", tgt: "allies", buff: "def" },
});
const SUPPORT = { tubig: "lunas", liwanag: "lunas", apoy: "tapang", lupa: "kalasag", hangin: "tapang", kidlat: "kalasag", dilim: "tapang" };

// Skills a species brings when you get it at its stage
function speciesSkills(spId) {
  const s = SPECIES[spId];
  const tree = SKILL_TREE[s.el];
  const out = [];
  const tiers = { 1: [0], 2: [0], 3: [0, 1], 4: [1, 2], 5: [2, 3] }[s.stage];
  for (const i of tiers) out.push(tree[i][0]);
  if (s.stage >= 3) out.push(SUPPORT[s.el]);
  if (s.stage >= 5 && (s.el === "tubig" || s.el === "liwanag")) out.push("lunasall");
  if (s.gising) out.push(tree[Math.min(3, s.stage - 1)][0]);
  return [...new Set(out)];
}

// ===== Personalities (affect stats) =====
const PERS = {
  matapang:  { name: "Matapang",  en: "Brave",    stat: "atk" },
  mahinahon: { name: "Mahinahon", en: "Calm",     stat: "def" },
  matalino:  { name: "Matalino",  en: "Smart",    stat: "int" },
  matatag:   { name: "Matatag",   en: "Steady",   stat: "res" },
  maliksi:   { name: "Maliksi",   en: "Nimble",   stat: "spd" },
  masayahin: { name: "Masayahin", en: "Cheerful", stat: "hp" },
  masipag:   { name: "Masipag",   en: "Diligent", stat: "sp" },
  mabait:    { name: "Mabait",    en: "Kind",     stat: "res" },
};
