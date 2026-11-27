// ===================== MAPS & STORY EVENTS (Prologue, Chapter 1, Chapter 2) =====================
const look = (skin, hair, shirt, style, extra) => Object.assign({ skin: SKIN[skin], hair, shirt, style: style || "short" }, extra || {});
const LK = {
  lola: look(1, "#d8d8d8", "#7bd86a", "bun", { pants: "#6a4a3a", skirt: "#6a4a3a", glasses: true }),
  rosa: look(1, "#3a1a0a", "#ff9a3a", "long", { pants: "#4a3a6a", skirt: "#4a3a6a" }),
  ben: look(2, "#888888", "#ffffff", "short", { pants: "#5a4a3a" }),
  bea: look(0, "#2a1a12", "#ff9ad5", "long", { pants: "#ff6a9a", skirt: "#ff6a9a" }),
  migo: look(1, "#1a1a1a", "#2b5cff", "short", { cap: "#e0384a" }),
  mayumi: look(1, "#5a2a5a", "#b36bff", "long", { pants: "#222", glasses: true }),
  nena: look(2, "#3a2a1a", "#ffd84a", "bun", { pants: "#7a3a2a", skirt: "#7a3a2a" }),
  tomas: look(3, "#222", "#4fd18b", "short", { cap: "#f5c542" }),
  kanor: look(2, "#ccc", "#c8a060", "short", { pants: "#3a3a3a" }),
  kid: look(1, "#2a1a12", "#7fc4ff", "short"),
  tita: look(0, "#5a3a1a", "#ff6a6a", "long", { skirt: "#333", pants: "#333" }),
};

// Dive destinations from the Kapihan terminal
const DIVES = [
  { name: "Plaza Pagbati", en: "Greeting Plaza (hub)", map: "sinag", x: 10, y: 12, cond: () => F("ch1done") },
  { name: "Palengke Datos", en: "Data Market", map: "palengke_d", x: 12, y: 18, cond: () => F("ch2dive") },
];

const EV = {};

function buildWorld() {
  // ---------------- BAHAY (Lola's house) ----------------
  const bahay = mkMap("bahay", 12, 10, "w", { name: "Bahay ni Lola", en: "Lola's House", indoor: true });
  bahay.frame(0, 0, 12, 10, "I");
  bahay.hline(1, 4, 4, "I"); bahay.set(3, 4, "w"); bahay.vline(5, 1, 4, "I");
  bahay.set(1, 1, "B").set(1, 2, "B").set(4, 1, "b");
  bahay.set(10, 1, "P").rect(7, 2, 3, 2, "r").set(8, 6, "t").set(9, 6, "t").rect(1, 8, 3, 1, "c").set(6, 1, "b").set(7, 1, "b");
  bahay.set(6, 9, "1").warp("1", "kalye", 5, 9, "down");
  bahay.night = false;
  Object.defineProperty(bahay, "night", { get: () => !!S && F("night") });
  bahay.npc({ id: "lola", x: 8, y: 5, look: LK.lola, dir: "down", talk: () => EV.lola(), mark: () => F("intro") && !F("gotPandesal") && !F("askedPandesal") || (F("gotPandesal") && !F("night")) || (F("day2") && !F("day2lola")) });
  bahay.onEnter = () => EV.wakeDay2();
  bahay.obj(1, 1, () => EV.bed()).obj(1, 2, () => EV.bed());
  bahay.obj(10, 1, async () => { await say("", "Lumang kompyuter ni Lola. May litrato ng pamilya sa desktop.", "Lola's old computer. There's a family photo on the desktop."); });
  bahay.obj(4, 1, async () => { await say("", "Mga librong Filipino. Hindi mo pa sila mabasa... sa ngayon.", "Filipino books. You can't read them yet... for now."); });
  bahay.obj(6, 1, async () => { await say("", "Mga litrato: si Lola noong bata pa, at ang nanay mo.", "Photos: Lola when she was young, and your mom."); });
  bahay.obj(7, 1, async () => { await say("", "Mga lumang album. May sulat: \"Para sa aking apo.\"", "Old albums. There's a note: \"For my grandchild.\""); });
  ["1,8", "2,8", "3,8"].forEach(k => bahay.objs[k] = async () => { await say("", "Amoy adobo... Masarap!", "Smells like adobo... Delicious!"); });

  // ---------------- KALYE (Barangay street) ----------------
  const k = mkMap("kalye", 30, 22, ",", { name: "Barangay San Lorenzo", en: "Your neighborhood in Manila" });
  k.frame(0, 0, 30, 22, "T");
  k.rect(1, 9, 28, 1, "_").rect(1, 12, 28, 1, "_").rect(1, 10, 29, 2, "=");
  k.house(2, 5, 7, 4, 3, 1);           // Lola's house, door (5,8)
  k.rect(10, 4, 6, 2, "h").hline(10, 6, 6, "W").set(10, 7, "#").set(15, 7, "#").rect(11, 7, 4, 1, ".").rect(10, 8, 6, 1, "c"); // sari-sari store
  k.set(16, 8, "S");
  k.house(18, 5, 8, 4, 3, 2, "#");     // Kapihan Sinag, door (21,8)
  k.set(26, 8, "S");
  k.house(19, 14, 9, 5, 4, 3);         // school, door (23,18)
  k.rect(1, 13, 16, 8, ","); k.rect(6, 15, 2, 2, "F"); k.rect(4, 14, 6, 1, "."); k.rect(4, 17, 6, 1, "."); k.vline(4, 14, 4, "."); k.vline(9, 14, 4, ".");
  k.set(2, 15, "f").set(12, 15, "f").set(13, 18, "f").set(11, 14, "T").set(14, 16, "T").set(1, 19, "T").set(3, 20, "T").set(2, 20, ",").set(15, 19, "T");
  k.set(1, 20, ",");
  k.set(10, 9, "L").set(17, 12, "L").set(3, 12, "L");
  k.rect(5, 9, 1, 1, "_");
  k.set(29, 10, "4").set(29, 11, "4");
  k.warp("1", "bahay", 6, 8, "up").warp("2", "kapihan", 6, 7, "up").warp("3", "kalye", 23, 19, "down").warp("4", "palengke", 1, 7, "right");
  k.warps["3"].cond = () => false; k.warps["3"].no = async () => { await say("", "Sarado ang paaralan ngayon. (Kabanata 3+)", "The school is closed for now. (Chapter 3+)"); };
  k.warps["4"].cond = () => F("ch2start"); k.warps["4"].no = async () => { await say("", "Papunta sa palengke. Wala ka pang dahilan para pumunta roon.", "This way to the market. You have no reason to go yet."); };
  k.obj(16, 8, async () => { await say("", "TINDAHAN NI ALING ROSA — Bukas!", "ALING ROSA'S STORE — Open! (\"bukas\" = open)"); });
  k.obj(26, 8, async () => { await say("", "KAPIHAN SINAG — Kape, Tinapay, at... Wi-Fi?", "SINAG CAFÉ — Coffee, Bread, and... Wi-Fi?"); });
  for (let x = 11; x <= 14; x++) k.objs[x + ",8"] = () => EV.rosa();
  k.npc({ id: "rosa", x: 12, y: 7, look: LK.rosa, dir: "down", talk: () => EV.rosa(), mark: () => F("askedPandesal") && !F("gotPandesal") });
  k.npc({ id: "bea", x: 8, y: 13, look: LK.bea, dir: "down", talk: () => EV.bea(), mark: () => !F("metBea") || (qOn("pusa") && F("foundCat")) });
  k.npc({ id: "ben", x: 5, y: 16, look: LK.ben, dir: "right", talk: () => EV.ben(), mark: () => !F("metBen") || (qOn("benbat") && F("voicebox")) });
  k.npc({ id: "cat", x: 2, y: 20, cat: true, talk: () => EV.cat(), cond: () => !F("foundCat") });
  k.npc({ id: "migo", x: 7, y: 9, look: LK.migo, dir: "left", talk: () => EV.migoStreet(), cond: () => F("day2") && !F("metMigo"), mark: () => true });
  k.npc({ id: "kid1", x: 13, y: 13, look: LK.kid, dir: "left", talk: () => EV.kid1() });
  k.npc({ id: "tita", x: 24, y: 12, look: LK.tita, dir: "down", talk: () => EV.tita() });

  // ---------------- KAPIHAN SINAG (café / hub) ----------------
  const kp = mkMap("kapihan", 13, 9, "w", { name: "Kapihan Sinag", en: "Sinag Café — your base", indoor: true });
  kp.frame(0, 0, 13, 9, "I");
  kp.rect(2, 2, 5, 1, "c").set(1, 1, "b").set(2, 1, "b");
  kp.set(9, 0, "Q").set(11, 2, "P");
  kp.set(9, 5, "t").set(3, 5, "t").set(10, 5, "t").rect(5, 4, 3, 2, "r");
  kp.set(6, 8, "1").warp("1", "kalye", 21, 9, "down");
  kp.npc({ id: "mayumi", x: 4, y: 1, look: LK.mayumi, dir: "down", talk: () => EV.mayumi(), mark: () => (F("metMigo") && !F("ch1done")) || (F("ch1done") && !F("ch2start")) || (qOn("bura3") && burasLeft() <= 0) || (qOn("scan1") && (S.scan.kidlatik || 0) >= 100) });
  kp.npc({ id: "migo_k", x: 8, y: 6, look: LK.migo, dir: "left", talk: () => EV.migoCafe(), cond: () => F("ch1done"), mark: () => !S.quests.migo1 });
  kp.npc({ id: "cust", x: 3, y: 6, look: LK.tita, dir: "up", talk: async () => { await say("Suki", "Masarap ang kape dito. Magandang umaga sa iyo!", "The coffee here is good. Good morning to you!"); } });
  kp.obj(9, 1, () => EV.board()); kp.obj(9, 0, () => EV.board());
  kp.obj(11, 2, () => EV.cafeTerminal()); kp.obj(10, 2, () => EV.cafeTerminal());
  for (let x = 2; x <= 6; x++) kp.objs[x + ",2"] = () => EV.mayumi();

  // ---------------- SINAGNET: PLAZA PAGBATI (digital hub) ----------------
  const sg = mkMap("sinag", 21, 16, "d", { name: "Sinagnet · Plaza Pagbati", en: "Digital world · Greeting Plaza", dig: true });
  Object.defineProperty(sg, "grey", { get: () => !!S && !F("ch1boss") });
  sg.frame(0, 0, 21, 16, "X");
  sg.rect(4, 6, 2, 2, "X").rect(15, 6, 2, 2, "X").rect(9, 2, 3, 1, "X");
  sg.set(3, 2, "P"); sg.set(17, 2, "P");
  sg.set(10, 15, "1").set(0, 8, "2").set(20, 8, "3");
  sg.warp("1", "lagusan", 12, 17, "up").warp("2", "bahay", 2, 2, "down").warp("3", "palengke_d", 12, 18, "up");
  sg.warps["1"].cond = () => F("hatched"); sg.warps["1"].no = async () => { await say("Tala", "Teka! Kailangan mo muna ng kasama. Pumili ka ng itlog!", "Wait! You need a partner first. Choose an egg!"); };
  sg.warps["2"].cond = () => F("ch1boss"); sg.warps["2"].no = async () => { await say("Tala", "Hindi ka pa makakalabas. Kailangan nating ibalik ang mga salita!", "You can't log out yet. We need to bring the words back!"); };
  sg.warps["3"].cond = () => F("ch2dive"); sg.warps["3"].no = async () => { await say("", "Nakakandado ang daan. · The path is locked.", ""); };
  sg.onEnter = () => EV.sinagEnter();
  sg.obj(3, 2, () => G.terminal(false)); sg.obj(17, 2, () => G.terminal(false));
  sg.npc({ id: "tala", x: 10, y: 9, tala: true, talk: () => EV.talaHub(), mark: () => !F("hatched") });
  [["pitik", 8, 5, "#ffb380", "#e8452c"], ["patak", 10, 5, "#a8d4ff", "#2a6fb8"], ["bulak", 12, 5, "#f2f7ff", "#7fd3ff"]].forEach(([id, x, y, a, b]) =>
    sg.npc({ id: "egg" + id, x, y, egg: [a, b], talk: () => EV.egg(), cond: () => !F("hatched") }));
  sg.npc({ id: "cit1", x: 6, y: 10, diwa: "butil", talk: () => EV.citizen(0), mute: () => !F("ch1boss") });
  sg.npc({ id: "cit2", x: 14, y: 11, diwa: "patak", talk: () => EV.citizen(1), mute: () => !F("ch1boss") });
  sg.npc({ id: "cit3", x: 16, y: 4, diwa: "bulak", talk: () => EV.citizen(2), mute: () => !F("ch1boss") });
  sg.npc({ id: "vend", x: 18, y: 12, diwa: "kabibe", talk: () => F("ch1boss") ? (G._back = null, G.shop()) : say("", "...", "(A shop Diwa. It can't speak... yet.)"), mute: () => !F("ch1boss") });

  // ---------------- LAGUSAN NG PAGBATI (dungeon 1) ----------------
  const lg = mkMap("lagusan", 26, 20, "X", { name: "Lagusan ng Pagbati", en: "Greeting Tunnel", dig: true, enc: { wild: ["pitik", "patak", "bulak", "butil", "bura", "bura"], lv: [2, 5], max: 2, rate: 0.1 } });
  lg.rect(11, 6, 3, 13, "d").rect(11, 12, 3, 3, "*");
  lg.rect(2, 9, 9, 3, "*").rect(2, 2, 3, 7, "*").set(3, 2, "C");
  lg.rect(14, 13, 9, 3, "*").set(22, 14, "C");
  lg.rect(14, 7, 9, 3, "*").rect(20, 3, 3, 4, "d").set(21, 3, "C");
  lg.rect(9, 1, 7, 5, "d");
  lg.set(12, 19, "1").warp("1", "sinag", 10, 14, "up");
  lg.npc({ id: "boss1", x: 12, y: 2, diwa: "ligaw", talk: () => EV.boss1(), cond: () => !F("ch1boss") });
  lg.trig = {}; [11, 12, 13].forEach(x => { lg.trig[x + ",10"] = () => EV.lagusanMid(); lg.trig[x + ",6"] = () => EV.lagusanPre(); });
  lg.obj(3, 2, () => EV.chest("lagusan", 3, 2, "voicebox"));
  lg.obj(22, 14, () => EV.chest("lagusan", 22, 14, "gamot"));
  lg.obj(21, 3, () => EV.chest("lagusan", 21, 3, "kendi"));

  // ---------------- PALENGKE (real-world market) ----------------
  const pl = mkMap("palengke", 22, 14, ".", { name: "Palengke ng San Lorenzo", en: "San Lorenzo Market" });
  pl.frame(0, 0, 22, 14, "#");
  pl.rect(1, 1, 20, 1, "h");
  pl.rect(3, 3, 5, 1, "k").rect(3, 9, 5, 1, "k").rect(12, 3, 6, 1, "k").rect(12, 9, 6, 1, "k").rect(10, 6, 2, 1, "k");
  pl.set(0, 7, "1").warp("1", "kalye", 28, 10, "left");
  pl.set(20, 12, "T").set(1, 12, "L").set(20, 2, "L");
  pl.npc({ id: "nena", x: 5, y: 4, look: LK.nena, dir: "down", talk: () => EV.nena(), mark: () => F("ch2start") && !qDone("mangga") });
  pl.npc({ id: "tomas", x: 14, y: 10, look: LK.tomas, dir: "up", talk: () => EV.tomas(), mark: () => F("ch2start") && !qDone("sukli") });
  pl.npc({ id: "kanor", x: 11, y: 7, look: LK.kanor, dir: "down", talk: () => EV.kanor(), mark: () => F("ch2start") && !F("ch2dive") || (F("ch2boss") && !F("ch2done")) });
  pl.npc({ id: "kid2", x: 16, y: 6, look: LK.kid, dir: "left", talk: async () => { await say("Bata", "Ilan ang Diwa mo? Ako, wala pa! Gusto ko ng marami!", "How many Diwa do you have? Me, none yet! I want a lot!"); } });

  // ---------------- PALENGKE DATOS (dungeon 2) ----------------
  const pd = mkMap("palengke_d", 26, 20, "X", { name: "Palengke Datos", en: "Data Market", dig: true, enc: { wild: ["butil", "bura", "siklab", "kidlatik", "pakpak", "kabibe", "kidlatik"], lv: [5, 9], max: 3, rate: 0.1 } });
  pd.rect(11, 12, 3, 7, "d").rect(3, 12, 20, 3, "*").rect(3, 4, 3, 8, "*").rect(20, 4, 3, 8, "*").rect(3, 3, 20, 2, "d").rect(8, 6, 10, 4, "*");
  pd.set(8, 5, "d").set(17, 5, "d");
  pd.rect(10, 6, 6, 1, "X").set(4, 5, "C").set(21, 11, "C").set(12, 8, "C");
  pd.rect(10, 1, 6, 2, "d");
  pd.set(12, 19, "1").warp("1", "sinag", 19, 8, "left");
  Object.defineProperty(pd, "grey", { get: () => !!S && !F("ch2boss") });
  pd.npc({ id: "boss2", x: 12, y: 1, diwa: "kidlatik", talk: () => EV.boss2(), cond: () => !F("ch2boss") });
  pd.npc({ id: "migo_d", x: 13, y: 15, look: LK.migo, dir: "left", talk: () => EV.migoDive(), cond: () => F("ch2dive") && !F("ch2boss") });
  pd.npc({ id: "aling_d", x: 6, y: 3, diwa: "kabibe", talk: async () => { await say("Tindera Diwa", F("ch2boss") ? "Isa, dalawa, tatlo! Bumalik ang mga numero! Salamat!" : "Ilan... ilan... Hindi ko mabilang...", F("ch2boss") ? "One, two, three! The numbers are back! Thanks!" : "How many... how many... I can't count..."); } });
  pd.obj(4, 5, () => EV.chest("palengke_d", 4, 5, "gamot2"));
  pd.obj(21, 11, () => EV.chest("palengke_d", 21, 11, "buhay"));
  pd.obj(12, 8, () => EV.chest("palengke_d", 12, 8, "kendi"));
  pd.trig = {}; for (let x = 10; x <= 15; x++) pd.trig[x + ",2"] = () => EV.pdPre();

  for (const m of [bahay, k, kp, sg, lg, pl, pd]) MAPS[m.id] = m;
}
// remove blank-map onEnter double fire guard
function burasLeft() { return 3 - ((S.cnt.bura || 0) - (S.cnt._bura3 || 0)); }

// ============================ EVENTS ============================
EV.prologue = async () => {
  await chapterCard(1);
  await narrate([
    ["Unang umaga mo sa Maynila.", "Your first morning in Manila."],
    ["Lumipat ka mula sa ibang bansa para tumira kasama si Lola.", "You moved here from abroad to live with your Lola (grandmother)."],
    ["Pero may problema... hindi ka marunong mag-Filipino.", "But there's a problem... you don't speak Filipino."],
  ]);
  await say("Lola Iska", "{P}! Gising ka na ba, apo? Magandang umaga!", "");
  await say(S.name, "(...Ano raw? Hindi ko naintindihan.)", "(...What did she say? I didn't understand.)");
  await say("", "*Bzzt!* Nag-vibrate ang telepono mo. May bagong app: SINAGNET.", "*Bzzt!* Your phone vibrates. A new app: SINAGNET.");
  await say("SINAGNET", "Kumusta, {P}! Ini-install ako ng pinsan mong si Migo. Tutulungan kitang matuto ng Filipino!", "Hi, {P}! Your cousin Migo installed me. I'll help you learn Filipino!");
  await teach(["magandang umaga", "po"], "SINAGNET");
  const ok = await reply("Lola Iska: \"Magandang umaga, apo!\"", "Reply to Lola respectfully:", "Magandang umaga po, Lola!", ["Paalam, Lola!", "Magandang gabi po!"], "magandang umaga");
  if (ok) await say("Lola Iska", "Ay, ang galing! Marunong ka na pala! Halika rito, apo.", "Oh, how wonderful! You know some already! Come here, grandchild.");
  else await say("Lola Iska", "Hihi. \"Magandang umaga po\" ang sagot, apo. Halika rito.", "Hehe. The answer is \"Magandang umaga po\", grandchild. Come here.");
  setF("intro");
  setObj("Kausapin si Lola", "Talk to Lola (move: joystick / WASD · talk: Ⓐ / Space)");
};
EV.lola = async () => {
  if (!F("askedPandesal")) {
    await say("Lola Iska", "Apo, puwede ka bang bumili ng pandesal kay Aling Rosa?", "Grandchild, could you buy some pandesal (bread rolls) from Aling Rosa?");
    await teach(["oo", "hindi", "opo"], "Lola");
    const ok = await reply("Lola Iska: \"Puwede ka ba?\"", "Can you? (answer politely: yes)", "Opo, Lola!", ["Hindi.", "Paalam!"], "opo");
    await say("Lola Iska", ok ? "Salamat, apo! Ang bait mo talaga." : "Hay naku... \"Opo\" ang magalang na \"oo\". Sige na, apo!", ok ? "Thank you, grandchild! You're so kind." : "Oh my... \"Opo\" is the polite \"yes\". Go on, grandchild!");
    await say("Lola Iska", "Ang tindahan ay sa labas, sa kanan ng bahay natin. Ingat!", "The store is outside, to the right of our house. Take care!");
    setF("askedPandesal"); setObj("Bumili ng pandesal kay Aling Rosa", "Buy pandesal from Aling Rosa's store (outside, to the right)");
    return;
  }
  if (!F("gotPandesal")) return say("Lola Iska", "Ang tindahan ni Aling Rosa ay sa labas, apo.", "Aling Rosa's store is outside, grandchild.");
  if (!F("night")) {
    await say("Lola Iska", "Ay, ang pandesal! Maraming salamat, apo!", "Oh, the pandesal! Thank you very much, grandchild!");
    await teach(["maraming salamat", "walang anuman"], "Lola");
    const ok = await reply("Lola Iska: \"Maraming salamat, apo!\"", "Lola thanks you. You say:", "Walang anuman po!", ["Kumusta po!", "Hindi po!"], "walang anuman");
    await say("Lola Iska", ok ? "Ang galing mo! Mabilis kang matuto." : "\"Walang anuman\" — ibig sabihin, \"you're welcome\". Kaya mo 'yan!", ok ? "You're great! You learn fast." : "\"Walang anuman\" means \"you're welcome\". You can do it!");
    S.items.pandesal = 0;
    await narrate([["Kumain kayo ni Lola. Nagkuwentuhan kayo buong araw...", "You and Lola ate together and talked all day..."], ["Gumabi na.", "Night fell."]]);
    setF("night");
    await say("Lola Iska", "Magandang gabi, apo. Matulog ka na. Bukas ulit!", "Good night, grandchild. Go to sleep. See you tomorrow!");
    await teach(["magandang gabi", "magandang hapon"], "Lola");
    setObj("Matulog sa kama", "Go to sleep in your bed (top-left room)");
    return;
  }
  if (F("night") && !F("ch1boss")) return say("Lola Iska", "Matulog ka na, apo. Magandang gabi.", "Go to sleep, grandchild. Good night.");
  if (F("day2") && !F("day2lola")) {
    await say("Lola Iska", "Magandang umaga, apo! Kumusta ang tulog mo?", "Good morning, grandchild! How did you sleep?");
    const ok = await reply("Lola Iska: \"Kumusta ka?\"", "How are you?", "Mabuti po, salamat!", ["Paalam po!", "Walang anuman!"], "mabuti");
    await say("Lola Iska", ok ? "Mabuti! Ay, nandiyan sa labas ang pinsan mong si Migo. Hinahanap ka." : "Sabihin mo: \"Mabuti po\" — \"I'm fine\". Ay, nasa labas si Migo, hinahanap ka!", ok ? "Good! Oh, your cousin Migo is outside. He's looking for you." : "Say \"Mabuti po\" — \"I'm fine\". Oh, Migo is outside looking for you!");
    setF("day2lola"); setObj("Hanapin si Migo sa labas", "Find Migo outside");
    return;
  }
  const lines = [["Kumain ka na ba, apo? Ingat ka sa labas!", "Have you eaten, grandchild? Take care outside!"], ["Ang nanay mo, mahilig din sa pandesal noong bata pa.", "Your mom loved pandesal too when she was little."], ["Mahal kita, apo. Masaya ako at nandito ka.", "I love you, grandchild. I'm happy you're here."]];
  const l = pick(lines); await say("Lola Iska", l[0], l[1]);
  if (!S.party.length) return;
  for (const u of S.party) healMon(S.mons[u]);
  await say("", "(Masarap na pagkain mula kay Lola. Gumaling ang mga Diwa mo!)", "(A good meal from Lola. Your Diwa feel refreshed!)");
};
EV.bed = async () => {
  if (F("night") && !F("ch1boss")) {
    await say("", "Humiga ka sa kama... Biglang umilaw ang telepono mo.", "You lie down... Suddenly your phone lights up.");
    await say("SINAGNET", "MAY PROBLEMA SA SINAGNET. KAILANGAN NAMIN ANG TULONG MO.", "THERE'S A PROBLEM IN SINAGNET. WE NEED YOUR HELP.");
    await say("", "Hinila ka ng liwanag papasok sa telepono!", "The light pulls you into the phone!");
    S.safe = { map: "sinag", x: 10, y: 12 };
    await warpTo("sinag", 10, 12, "up");
    return;
  }
  await say("", "Ang kama mo. Malambot at mabango.", "Your bed. Soft and smells nice.");
  if (S.party.length && (await choose("Magpahinga?", "Rest and heal your Diwa?", [["Oo", "Yes"], ["Hindi", "No"]])) === 0) { for (const u of S.party.concat(S.farm)) healMon(S.mons[u]); toast("Nakapagpahinga! · Rested!"); }
};
EV.rosa = async () => {
  if (!F("metRosa")) {
    setF("metRosa");
    await say("Aling Rosa", "Uy, ikaw pala ang apo ni Lola Iska! Kumusta!", "Oh, you must be Lola Iska's grandchild! Hello!");
    await teach(["kumusta", "salamat", "ano"], "Aling Rosa");
  }
  if (F("askedPandesal") && !F("gotPandesal")) {
    const ok = await reply("Aling Rosa: \"Ano ang bibilhin mo?\"", "What will you buy?", "Pandesal po.", ["Paalam po.", "Hindi po."], "ano");
    if (!ok) await say("Aling Rosa", "Ha? Ah, pandesal ba? \"Ano\" means \"what\". Heto!", "Huh? Ah, pandesal? \"Ano\" means \"what\". Here!");
    give("pandesal", 1);
    const ok2 = await reply("Aling Rosa: \"Heto ang pandesal mo!\"", "Here's your pandesal! (thank her)", "Salamat po!", ["Kumusta po!", "Opo!"], "salamat");
    await say("Aling Rosa", ok2 ? "Walang anuman! Ang galing mo mag-Filipino!" : "Ang \"thank you\" ay \"salamat\". Walang anuman!", ok2 ? "You're welcome! Your Filipino is great!" : "\"Thank you\" is \"salamat\". You're welcome!");
    setF("gotPandesal"); setObj("Ibigay ang pandesal kay Lola", "Bring the pandesal back to Lola");
    return;
  }
  const l = pick([["Kumusta, {P}! Bili ka ulit, ha!", "Hi {P}! Come buy again, okay!"], ["May bagong tinapay ako bukas!", "I'll have new bread tomorrow!"]]);
  await say("Aling Rosa", l[0], l[1]);
  if (S.party.length) { G._back = null; G.shop(); }
};
EV.bea = async () => {
  if (!F("metBea")) {
    setF("metBea");
    await say("Bea", "Uy! Bago ka dito? Ano ang pangalan mo?", "Hey! Are you new here? What's your name?");
    await teach(["pangalan", "ako", "ikaw"], "Bea");
    const ok = await reply("Bea: \"Ano ang pangalan mo?\"", "What is your name?", "Ako si {P}.", ["Ikaw si {P}.", "Paalam si {P}."], "ako");
    await say("Bea", ok ? "Hi, {KA} {P}! Ako si Bea!" : "Hihi, \"Ako si {P}\" dapat! Ako si Bea!", ok ? "Hi, {KA} {P}! I'm Bea! (She calls you \"{KA}\" — {KAEN} — to show respect.)" : "Hehe, it should be \"Ako si {P}\"! I'm Bea!");
    await say("Bea", "{KA}, nawawala ang pusa ko si Mingming... Puwede mo ba siyang hanapin?", "{KA}, my cat Mingming is missing... Can you look for her?");
    qStart("pusa");
    await say("Bea", "Sige, paalam! Ingat ka!", "Okay, bye! Take care!");
    await teach(["paalam", "ingat"], "Bea");
    return;
  }
  if (qOn("pusa") && F("foundCat")) {
    await say("Bea", "MINGMING!! Salamat, {KA} {P}! Maraming salamat!", "MINGMING!! Thank you, {KA} {P}! Thank you so much!");
    await reply("Bea: \"Maraming salamat!\"", "Respond:", "Walang anuman!", ["Magandang gabi!", "Hindi!"], "walang anuman");
    qFinish("pusa", 40, { gamot: 1 });
    return;
  }
  await say("Bea", qOn("pusa") ? "Nasaan na kaya si Mingming? Mahilig siya magtago sa mga puno..." : "Ingat ka, {KA}!", qOn("pusa") ? "Where could Mingming be? She likes hiding near trees..." : "Take care, {KA}!");
};
EV.cat = async () => {
  await say("Mingming", "Meow!", "(It's Mingming, Bea's cat!)");
  if (qOn("pusa")) { setF("foundCat"); await say("", "Binuhat mo si Mingming. Dalhin siya kay Bea!", "You pick up Mingming. Bring her to Bea!"); }
};
EV.ben = async () => {
  if (!F("metBen")) {
    setF("metBen");
    await say("Mang Ben", "Magandang umaga! Kumusta ka, iho?".replace("iho", S.gender === "babae" ? "iha" : "iho"), "Good morning! How are you, young one?");
    await teach(["mabuti"], "Mang Ben");
    const ok = await reply("Mang Ben: \"Kumusta ka?\"", "How are you?", "Mabuti po, salamat!", ["Paalam po!", "Ako po!"], "kumusta");
    await say("Mang Ben", ok ? "Mabuti! Ang galing!" : "Sabihin mo \"Mabuti po!\" — \"I'm fine!\"", ok ? "Good! Great job!" : "Say \"Mabuti po!\" — \"I'm fine!\"");
    await say("Mang Ben", "Tandaan: umaga, hapon, gabi. Magandang umaga, magandang hapon, magandang gabi!", "Remember: morning, afternoon, evening. Good morning, good afternoon, good evening!");
    return;
  }
  if (F("ch1boss") && !S.quests.benbat) {
    await say("Mang Ben", "Alam mo, kagabi... nanaginip ako na nawala ang boses ko.", "You know, last night... I dreamed I lost my voice.");
    await say("Mang Ben", "Parang may naiwan pa ako doon. Isang kahon... Hanapin mo para sa akin?", "It feels like I left something there. A box... Will you find it for me?");
    qStart("benbat"); return;
  }
  if (qOn("benbat") && F("voicebox")) {
    await say("Mang Ben", "Ang kahon! Parang... mas malinaw na ang boses ko! Salamat, bata!", "The box! It's like... my voice is clearer! Thank you, kid!");
    qFinish("benbat", 60, { kendi: 2 }); return;
  }
  await say("Mang Ben", "Magandang " + (F("night") && !F("day2") ? "gabi" : "umaga") + "! Ingat sa kalye, maraming jeep!", "Good " + (F("night") && !F("day2") ? "evening" : "morning") + "! Careful on the street, lots of jeepneys!");
};
EV.kid1 = async () => {
  const ok = await reply("Bata: \"Uy! Oo o hindi: may Diwa ka ba?\"", "Hey! Yes or no: do you have a Diwa?", S.party.length ? "Oo!" : "Hindi.", [S.party.length ? "Hindi." : "Oo!", "Paalam!"], S.party.length ? "oo" : "hindi");
  await say("Bata", ok ? (S.party.length ? "Wow! Ang suwerte mo!" : "Ako rin, wala pa.") : "Ha? Hindi kita maintindihan, hihi.", ok ? (S.party.length ? "Wow! You're so lucky!" : "Me neither, not yet.") : "Huh? I don't understand you, hehe.");
};
EV.tita = async () => {
  if (!F("day2")) return say("Tita Joy", "Ikaw ang apo ni Iska? Ang laki mo na! Kumusta ang nanay mo?", "You're Iska's grandchild? You've gotten so big! How's your mom?");
  await say("Tita Joy", "Narinig mo ba? May mga taong nakakalimot ng mga salita sa barangay. Nakakatakot!", "Did you hear? Some people in the barangay are forgetting words. Scary!");
};

// ---------- Sinagnet / Chapter 1 digital ----------
EV.sinagEnter = async () => {
  if (F("metTala")) return;
  setF("metTala");
  await say("???", "...", "(Everything is grey and silent. Shapes of people stand frozen.)");
  await say("Tala", "Uy! Gising ka na? Kumusta!", "Hey! Are you awake? Hello!");
  await say("Tala", "Ako si Tala. Isa akong Diwa — nilalang ng datos at salita.", "I'm Tala. I'm a Diwa — a creature made of data and words.");
  await say("Tala", "Nasa Sinagnet ka. Ang mundong ito ay gawa sa wikang Filipino.", "You're in Sinagnet. This world is built from the Filipino language.");
  await say("Tala", "Pero may virus na tinatawag na Ang Pipi. Binubura niya ang mga salita!", "But a virus called Ang Pipi (\"The Mute\") is erasing the words!");
  await say("Tala", "Kapag nawala ang salita sa Sinagnet... nakakalimutan din ito ng mga tao sa totoong mundo.", "When a word vanishes in Sinagnet... people in the real world forget it too.");
  await say("Tala", "Kaya pala hindi ka makaintindi sa Lola mo... at kaya ka napili ng Sinagnet.", "That's partly why it's so hard for you to understand your Lola... and why Sinagnet chose you.");
  await say("Tala", "Pumili ka ng itlog sa harap. Iyan ang magiging kasama mo!", "Pick one of the eggs up front. It'll become your partner!");
  setObj("Pumili ng itlog", "Choose an egg (walk up to one and press Ⓐ)");
};
EV.egg = async () => {
  if (F("hatched")) return;
  const id = await chooseEgg();
  setF("hatched");
  await say("Tala", `Ang cute! Alagaan mo si ${SPECIES[id].name}. Lalakas siya habang natututo ka.`, `So cute! Take care of ${SPECIES[id].name}. It grows stronger as YOU learn.`);
  await say("Tala", "Sa laban, sasagot ka ng tanong sa Filipino. Tamang sagot = malakas na atake!", "In battle, you answer Filipino questions. Right answer = powerful attack!");
  await say("Tala", "Habang lumalaban, naii-scan mo ang kalaban. Sa 100%, puwede mo silang i-convert sa Lab terminal!", "While fighting, you scan enemies. At 100%, you can convert them at a Lab terminal!");
  await say("Tala", "Ngayon, pumunta tayo sa Lagusan ng Pagbati — sa portal sa ibaba. Doon nagtatago ang nagnakaw ng mga salita.", "Now let's go to the Greeting Tunnel — through the portal at the bottom. The word thief hides there.");
  setObj("Pumasok sa Lagusan ng Pagbati", "Enter the Greeting Tunnel (portal at the bottom)");
};
EV.talaHub = async () => {
  if (!F("hatched")) return say("Tala", "Pumili ka muna ng itlog!", "Choose an egg first!");
  if (!F("ch1boss")) return say("Tala", "Sa portal sa ibaba ang Lagusan. May Lab terminal din dito kung kailangan mo.", "The Tunnel is through the bottom portal. There are Lab terminals here too if you need them.");
  if (!F("ch1done")) return say("Tala", "Mag-log out ka sa portal sa kaliwa. Magkita tayo ulit!", "Log out through the portal on the left. See you again!");
  const l = pick([["Bawat salitang natutunan mo ay nagpapalakas sa Sinagnet!", "Every word you learn makes Sinagnet stronger!"], ["Subukan mong mag-de-ebolb para lumakas pa ang Diwa mo!", "Try de-evolving to make your Diwa even stronger long-term!"], ["Pagsasama ang tawag sa bond ninyo ng Diwa mo. Lumalaki ito sa bawat laban at ebolusyon.", "\"Pagsasama\" is your bond with your Diwa. It grows with each battle and evolution."]]);
  await say("Tala", l[0], l[1]);
};
EV.citizen = async i => {
  if (!F("ch1boss")) return say("", "...", "(They try to speak, but no sound comes out.)");
  const L = [["Kumusta! Salamat sa pagbalik ng mga salita namin!", "Hello! Thanks for bringing our words back!"], ["Magandang gabi! Ay, umaga na ba sa totoong mundo?", "Good evening! Oh, is it morning in the real world?"], ["Ingat ka sa Ang Pipi. Naririnig ko siya sa malayo...", "Be careful of Ang Pipi. I hear it in the distance..."]][i];
  await say("Diwa", L[0], L[1], { diwa: ["butil", "patak", "bulak"][i] });
};
EV.chest = async (map, x, y, what) => {
  const key = "chest_" + map + ":" + x + ":" + y;
  if (F(key)) return say("", "Wala nang laman. · It's empty.", "");
  setF(key); MAPS[map].set(x, y, "o");
  if (what === "voicebox") { await say("", "May nakita kang \"Kahon ng Boses\"! Parang may boses na bumubulong: \"Kumusta...\"", "You found a \"Voice Box\"! A voice whispers inside: \"Kumusta...\""); setF("voicebox"); S.piso += 20; return; }
  give(what, 1);
};
EV.lagusanMid = async () => {
  if (F("lagMid") || !F("hatched")) return;
  setF("lagMid");
  await say("???", "Ku...mus...ta...", "(A voice echoes through the tunnel: \"Hel...lo...\")");
  await say("Tala", "Narinig mo 'yon? Boses iyon ng mga taga-barangay mo! Malapit na tayo.", "Did you hear that? Those are voices from your neighborhood! We're close.");
  const mine = SPECIES[S.mons[S.party[0]].sp].id;
  const friend = ["pitik", "patak", "bulak"].find(x => x !== mine && x !== "pitik") || "patak";
  await say("Diwa", "...Ikaw ba ang Tagapagsalita? Sasama ako sa iyo!", "...Are you the Speaker? I'll come with you!", { diwa: friend });
  const m = newMon(friend, 4); m.bond = 2; addMon(m); S.scan[friend] = S.scan[friend] || 0;
  await say("Tala", `Sumali si ${SPECIES[friend].name} sa koponan mo! Dalawa na kayo.`, `${SPECIES[friend].name} joined your team! Now there are two of you.`);
};
EV.lagusanPre = async () => {
  if (F("lagPre") || F("ch1boss")) return;
  setF("lagPre");
  await say("Tala", "Ayan! Isang Diwang nabaliw dahil sa Ang Pipi. Siya ang may hawak ng mga salita!", "There! A Diwa driven mad by Ang Pipi. It's holding the stolen words!");
  await say("Tala", "Ihanda ang koponan mo. Puwede kang bumalik sa Lab terminal kung kailangan.", "Prepare your team. You can go back to a Lab terminal if you need to.");
};
EV.boss1 = async () => {
  await say("Ligaw na Bantay", "Grrr... SALITA... AKIN...", "Grrr... WORDS... MINE...", { diwa: "ligaw" });
  const r = await fight([["ligaw", 5, 2.2]], { boss: true, bossName: "Ligaw na Bantay" });
  if (r !== "win") return;
  setF("ch1boss"); S.introduced[1] = true;
  await say("Tala", "Nagawa natin! Bumabalik ang mga salita!", "We did it! The words are coming back!");
  for (const u of S.party) healMon(S.mons[u]);
  await warpTo("sinag", 10, 9, "down");
  await say("Tala", "Tingnan mo! Bumalik ang kulay ng Plaza Pagbati!", "Look! Greeting Plaza's colors are back!");
  await say("Tala", "Kausapin mo ang mga Diwa dito. Tapos, mag-log out ka sa portal sa kaliwa.", "Talk to the Diwa here. Then log out through the portal on the left.");
  S.safe = { map: "sinag", x: 10, y: 12 };
  setObj("Mag-log out (portal sa kaliwa)", "Log out (portal on the left)");
};
EV.wakeDay2 = async () => {
  if (!F("ch1boss") || F("day2")) return;
  setF("day2"); setF("night", false);
  S.safe = { map: "bahay", x: 2, y: 2 };
  await narrate([["Nagising ka. Umaga na.", "You wake up. It's morning."], ["Panaginip lang ba iyon...?", "Was it just a dream...?"]]);
  await say("SINAGNET", "Hindi panaginip iyon, {P}! — Tala", "That wasn't a dream, {P}! — Tala");
  setObj("Kausapin si Lola", "Talk to Lola");
};
EV.migoStreet = async () => {
  setF("metMigo");
  await say("Migo", "Yo, {P}! Finally! Ako si Migo, pinsan mo. Na-download mo ba yung SINAGNET?", "Yo, {P}! Finally! I'm Migo, your cousin. Did you download SINAGNET?");
  await say("Migo", "Wait... nakapasok ka na?! Seryoso? Ako, hindi pa!", "Wait... you already got IN?! Seriously? I haven't yet!");
  await say("Migo", "Honestly, hindi rin ako marunong mag-Filipino. Lumaki ako sa abroad, tulad mo.", "Honestly, I can't speak Filipino either. I grew up abroad, like you.");
  await say("Migo", "Tara sa Kapihan Sinag! Si Ate Mayumi, yung may-ari, alam niya ang tungkol sa Sinagnet.", "Let's go to Sinag Café! Ate Mayumi, the owner, knows about Sinagnet.");
  setObj("Pumunta sa Kapihan Sinag", "Go to Sinag Café (the building to the right of the store)");
};
EV.mayumi = async () => {
  if (!F("metMigo")) return say("Ate Mayumi", "Magandang umaga! Kape?", "Good morning! Coffee?");
  if (!F("ch1done")) {
    await say("Ate Mayumi", "Ikaw pala si {P}. Nakita kita... sa Sinagnet kagabi.", "So you're {P}. I saw you... in Sinagnet last night.");
    await say("Ate Mayumi", "Ako rin ay isang Tagapagsalita — isang Speaker. Noong bata pa ako, ako ang tumulong sa Sinagnet.", "I'm a Speaker too. When I was young, I was the one who helped Sinagnet.");
    await say("Ate Mayumi", "Pero tumigil ako. Nakalimutan ko ang wika ko sa ibang bansa... at nawala ang Diwa ko.", "But I stopped. I forgot my language while abroad... and my Diwa faded away.");
    await say("Ate Mayumi", "Ngayon, lumalakas ang Ang Pipi. Kailangan ka namin.", "Now Ang Pipi is getting stronger. We need you.");
    await say("Ate Mayumi", "Gamitin mo ang terminal sa sulok para pumasok sa Sinagnet anumang oras. May Lab din doon.", "Use the terminal in the corner to dive into Sinagnet anytime. It has a Lab too.");
    await say("Ate Mayumi", "At tingnan mo ang board. Maraming tao ang may pakiusap — mga request.", "And check the board. Lots of people have requests.");
    setF("ch1done"); S.chap = 1; S.ch = 2;
    S.safe = { map: "kapihan", x: 6, y: 6 };
    qStart("bura3"); S.cnt._bura3 = S.cnt.bura || 0;
    await chapterCard(2);
    await say("Ate Mayumi", "May problema na naman. Sa palengke, nakakalimutan ng mga tindero ang mga numero!", "There's another problem. At the market, the vendors are forgetting numbers!");
    await say("Ate Mayumi", "Turuan kita ng ilang numero bago ka pumunta.", "Let me teach you some numbers before you go.");
    await teach(["isa", "dalawa", "tatlo", "apat", "lima"], "Ate Mayumi");
    const ok = await reply("Ate Mayumi: \"Ilan ito? ✋\" (5 fingers)", "How many is this?", "lima", ["tatlo", "isa"], "lima");
    await say("Ate Mayumi", ok ? "Tama! Pumunta ka sa palengke — sa dulo ng kalye, sa kanan." : "Lima ang tamang sagot — five. Pumunta ka sa palengke sa kanan ng kalye.", ok ? "Correct! Go to the market — at the end of the street, to the right." : "Five is \"lima\". Head to the market at the right end of the street.");
    setF("ch2start"); setObj("Pumunta sa palengke", "Go to the market (east end of the street)");
    return;
  }
  if (qOn("bura3") && burasLeft() <= 0) { await say("Ate Mayumi", "Tatlong Bura! Ang galing mo. Heto ang gantimpala mo.", "Three Bura! Great job. Here's your reward."); qFinish("bura3", 50, { gamot: 2 }); return; }
  if (qOn("scan1") && (S.scan.kidlatik || 0) >= 100) { await say("Ate Mayumi", "100% na ang scan ng Kidlatik! Puwede mo na siyang i-convert sa terminal.", "Kidlatik is scanned to 100%! You can convert it at the terminal now."); qFinish("scan1", 80, { buhay: 1 }); return; }
  if (F("ch2boss") && !F("ch2done")) return say("Ate Mayumi", "Kausapin mo si Mang Kanor sa palengke. Baka naaalala na niya ang mga numero!", "Talk to Mang Kanor at the market. He might remember the numbers now!");
  if (F("ch2done")) return EV.ch2After();
  if (F("ch2start") && !F("ch2dive")) return say("Ate Mayumi", "Ang palengke ay nasa silangang dulo ng kalye.", "The market is at the east end of the street.");
  await say("Ate Mayumi", "Gamitin mo ang terminal para pumasok sa Palengke Datos!", "Use the terminal to dive into the Data Market!");
};
EV.board = async () => {
  await say("", "PAKIUSAP BOARD — Mga request ng mga tao.", "REQUEST BOARD — People's requests.");
  if (F("ch1done") && !S.quests.bura3) qStart("bura3");
  if (F("ch2start") && !S.quests.scan1) { qStart("scan1"); return; }
  G._back = null; G.questLog();
};
EV.cafeTerminal = async () => {
  if (!F("ch1done")) return say("", "Isang lumang kompyuter. Nakakandado. · An old computer. It's locked.", "");
  G.terminal(true);
};
EV.migoCafe = async () => {
  if (!S.quests.migo1) {
    await say("Migo", "{P}! Turuan mo naman ako. Tanungin mo ako... este, tanungin ko ang sarili ko gamit ang mga sagot mo!", "{P}! Teach me. Quiz me... I mean, let's see if YOU can answer for me!");
    qStart("migo1");
  }
  if (qOn("migo1")) {
    let ok = 0;
    for (let i = 0; i < 4; i++) if (await ask("", { title: `Turuan si Migo ${i + 1}/4` })) ok++;
    if (ok >= 4) { await say("Migo", "Whoa, gets ko na! Salamat, insan!", "Whoa, I get it now! Thanks, cuz!"); qFinish("migo1", 30, { kendi: 1 }); for (const u of S.party.slice(0, 1)) S.mons[u].bond += 2; }
    else await say("Migo", `${ok}/4... Subukan natin ulit mamaya!`, `${ok}/4... Let's try again later!`);
    return;
  }
  const l = pick([["Insan, tingin mo magkakaroon din ako ng Diwa?", "Cuz, do you think I'll get a Diwa too?"], ["Ang hirap ng 'ng' at 'nang'. Bakit dalawa?!", "'ng' and 'nang' are so hard. Why are there two?!"], ["Sabi ni Lola, 'Mahal kita' daw ang 'I love you'. Cute.", "Lola says 'Mahal kita' means 'I love you'. Cute."]]);
  await say("Migo", l[0], l[1]);
};

// ---------- Chapter 2 ----------
EV.kanor = async () => {
  if (!F("ch2start")) return say("Mang Kanor", "Magandang umaga! Bili na kayo!", "Good morning! Come buy!");
  if (!F("ch2dive")) {
    await say("Mang Kanor", "Isa... dalawa... tatlo... at... ano ang kasunod?! Hindi ko maalala!", "One... two... three... and... what's next?! I can't remember!");
    await say("SINAGNET", "Bzzt! Ito ang mga numerong nawawala:", "Bzzt! These are the missing numbers:");
    await teach(["anim", "pito", "walo", "siyam", "sampu", "ilan"], "SINAGNET");
    await say("Tala", "{P}! Nabubura ang mga numero sa Palengke Datos! Pumasok ka gamit ang terminal sa Kapihan!", "{P}! The numbers are being erased in the Data Market! Dive in using the Kapihan terminal!");
    setF("ch2dive"); setObj("Pumasok sa Palengke Datos", "Dive into the Data Market (Kapihan terminal)");
    return;
  }
  if (F("ch2boss") && !F("ch2done")) {
    await say("Mang Kanor", "Isa, dalawa, tatlo, apat, lima, anim, pito, walo, siyam, sampu! NAAALALA KO NA!", "One through ten! I REMEMBER NOW!");
    const ok = await reply("Mang Kanor: \"Ilan ang daliri ko? 🖐️🖐️\" (10)", "How many fingers?", "sampu", ["siyam", "walo"], "sampu");
    await say("Mang Kanor", ok ? "Tama! Sampu! Salamat, bata. Heto, para sa iyo." : "Sampu! Ten! Hehe. Salamat pa rin, heto.", ok ? "Right! Ten! Thank you, kid. Here, for you." : "Ten! Hehe. Thanks anyway, here.");
    give("gamot2", 1); S.piso += 100;
    setF("ch2done"); S.chap = 2; S.ch = 3; S.introduced[2] = true;
    await say("Migo", "Insan... nakita mo ba yung anino sa dulo ng Palengke Datos? Walang mukha...", "Cuz... did you see that shadow at the end of the Data Market? It had no face...");
    await say("Tala", "Ang Pipi iyon. Hindi pa siya tapos.", "That was Ang Pipi. It isn't done yet.");
    await chapterCard(3, "Kabanata 3 (Hardin ng Kulay) — susunod na update · Chapter 3 is coming in the next update. Ang mundo ay bukas: mag-explore, gawin ang mga pakiusap, at palakasin ang koponan mo! · The world stays open: explore, finish requests, and build up your team!");
    setObj("Palakasin ang koponan at tapusin ang mga pakiusap", "Build your team & finish requests (Chapter 3 coming soon)");
    return;
  }
  await say("Mang Kanor", "Bilisan mo! Pumasok ka sa Palengke Datos!", "Hurry! Go into the Data Market!");
};
EV.ch2After = async () => { await say("Ate Mayumi", "Ang galing mo, {P}. Pero ramdam ko... may mas malaking bagyo pang darating.", "You did great, {P}. But I can feel it... a bigger storm is coming."); };
EV.nena = async () => {
  if (!F("ch2start")) return say("Aling Nena", "Mangga! Matamis na mangga!", "Mangoes! Sweet mangoes!");
  if (!S.quests.mangga) {
    await say("Aling Nena", "Iho/Iha, tulungan mo ako! Hindi ko na alam kung marami o kaunti ang mangga ko!".replace("Iho/Iha", S.gender === "babae" ? "Iha" : "Iho"), "Help me! I don't know if I have many or few mangoes anymore!");
    await teach(["marami", "kaunti"], "Aling Nena");
    qStart("mangga");
  }
  if (qOn("mangga")) {
    const qs = [["🥭🥭🥭", "tatlo", ["apat", "isa"]], ["🥭🥭🥭🥭🥭🥭🥭", "pito", ["anim", "walo"]], ["🥭🥭🥭🥭🥭🥭🥭🥭🥭🥭", "sampu", ["siyam", "lima"]]];
    let ok = 0;
    for (const [m, a, w] of qs) if (await reply(`Aling Nena: "Ilan ang mangga?" ${m}`, "How many mangoes?", a, w, a)) ok++;
    if (ok === 3) { await say("Aling Nena", "Ang dami! Marami pala akong mangga! Salamat! Heto, isang mangga para sa iyo.", "So many! I have lots of mangoes! Thanks! Here's a mango for you."); qFinish("mangga", 50, { mangga: 1, gamot: 1 }); }
    else await say("Aling Nena", "Hmm, parang mali... Bilangin natin ulit mamaya.", "Hmm, that seems wrong... Let's count again later.");
    return;
  }
  await say("Aling Nena", "Marami akong mangga ngayon! Salamat ulit!", "I have lots of mangoes today! Thanks again!");
};
EV.tomas = async () => {
  if (!F("ch2start")) return say("Mang Tomas", "Isda! Sariwang isda!", "Fish! Fresh fish!");
  if (!S.quests.sukli) {
    await say("Mang Tomas", "Hay naku. May pera ba? Wala? May isda? Wala?! Gulong-gulo ako!", "Oh no. Is there money? None? Is there fish? None?! I'm so confused!");
    await teach(["may", "wala"], "Mang Tomas");
    qStart("sukli");
  }
  if (qOn("sukli")) {
    const a = await reply("Mang Tomas: \"___ isda sa mesa.\" (🐟 is on the table)", "There IS fish on the table:", "May", ["Wala", "Ilan"], "may");
    const b = await reply("Mang Tomas: \"___ akong pera.\" (empty wallet 👛)", "I have NO money:", "Wala", ["May", "Marami"], "wala");
    const c = await reply("Mang Tomas: \"___ ang isda mo?\" (asking the amount)", "HOW MANY fish do you have?", "Ilan", ["Ano", "Wala"], "ilan");
    if (a && b && c) { await say("Mang Tomas", "Ayan! Malinaw na! Salamat, bata. Heto ang bayad mo.", "There! It's clear now! Thanks, kid. Here's your pay."); qFinish("sukli", 70, { kendi: 1 }); }
    else await say("Mang Tomas", "Hmm... Balikan mo ako mamaya, ha?", "Hmm... Come back to me later, okay?");
    return;
  }
  await say("Mang Tomas", "May isda ako ngayon — marami!", "I have fish today — lots!");
};
EV.migoDive = async () => {
  if (!F("migoDive")) {
    setF("migoDive");
    await say("Migo", "{P}!! Nakapasok din ako! Pero... wala akong Diwa. Haha.", "{P}!! I finally got in! But... I don't have a Diwa. Haha.");
    await say("Migo", "Susundan na lang kita. Pero heto — nakita ko 'to sa daan.", "I'll just follow you. But here — I found this on the way.");
    give("gamot", 2);
    await say("Migo", "May malaking Diwa sa itaas. Tingnan mo ang mga numero sa pader... parang nabubura!", "There's a big Diwa up top. Look at the numbers on the walls... they're being erased!");
    return;
  }
  await say("Migo", "Kaya mo 'yan, insan! Isa, dalawa, tatlo — laban!", "You got this, cuz! One, two, three — fight!");
};
EV.pdPre = async () => {
  if (F("pdPre") || F("ch2boss")) return;
  setF("pdPre");
  await say("???", ".........", "(A cold static fills the air. Something without a face is watching from the shadows.)");
  await say("Tala", "Ang Pipi... Nandito siya kanina. Pero ang Bantay ng Palengke ang haharap sa atin!", "Ang Pipi... It was just here. But the Market Guardian is the one we have to face!");
};
EV.boss2 = async () => {
  await say("Bantay ng Palengke", "ISA... ISA... ISA... WALANG... KASUNOD...", "ONE... ONE... ONE... NOTHING... COMES NEXT...", { diwa: "kidlatik" });
  const r = await fight([["kidlatik", 11, 2.5], ["bura", 9, 1.5]], { boss: true, bossName: "Bantay ng Palengke" });
  if (r !== "win") return;
  setF("ch2boss");
  await say("Tala", "Bumalik ang mga numero! Bumalik ka sa palengke at kausapin si Mang Kanor!", "The numbers are back! Return to the market and talk to Mang Kanor!");
  for (const u of S.party) healMon(S.mons[u]);
  setObj("Kausapin si Mang Kanor sa palengke", "Talk to Mang Kanor at the market");
  await warpTo("kapihan", 10, 3, "left");
};
