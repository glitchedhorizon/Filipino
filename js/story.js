// Shared story data
const SPEAKER_COLOR = { "Tala": "#ffd84a", "Migo": "#4aa8ff", "Lola Iska": "#7bd86a", "Ate Mayumi": "#ff8fb1", "Ang Pipi": "#b9b9c9", "???": "#b9b9c9", "Tinig": "#fff6b0", "Aling Rosa": "#ffb347", "Mang Ben": "#c8a060", "Bea": "#ff9ad5" };
const LESSON_NAMES = {
  1: ["Pagbati", "Greetings"], 2: ["Mga Numero", "Numbers"], 3: ["Kulay at Anyo", "Colors & looks"], 4: ["Pamilya", "Family"],
  5: ["Pagkain", "Food"], 6: ["Galaw", "Actions"], 7: ["Oras at Lugar", "Time & places"], 8: ["Pangungusap", "Sentences"],
};
const ITEMS = {
  gamot:  { name: "Gamot", en: "Medicine (heal 50%)", price: 30, use: "heal", amt: 0.5 },
  gamot2: { name: "Malakas na Gamot", en: "Strong Medicine (full heal)", price: 90, use: "heal", amt: 1 },
  kendi:  { name: "SP Kendi", en: "SP Candy (restore 50% SP)", price: 40, use: "sp", amt: 0.5 },
  buhay:  { name: "Buhay", en: "Revive (50% HP)", price: 120, use: "revive", amt: 0.5 },
  pandesal: { name: "Pandesal", en: "Bread rolls for Lola", price: 0, key: true },
  mangga: { name: "Mangga", en: "Mango (for Migo)", price: 0, key: true },
};
// Main story chapters (titles shown in the menu / chapter cards)
const CHAPTER_TITLES = [
  null,
  ["Kabanata 1: Bagong Simula", "Chapter 1: A New Beginning"],
  ["Kabanata 2: Ang Bilang ng Palengke", "Chapter 2: The Market's Numbers"],
  ["Kabanata 3: Ang Hardin na Walang Kulay", "Chapter 3: The Colorless Garden"],
];
// Side requests (Pakiusap) — shown on the Kapihan board & quest log
const QUESTS = {
  pusa:   { t: "Nawawalang Pusa", en: "The Missing Cat", from: "Bea", d: "Hanapin si Mingming, ang pusa ni Bea, sa barangay.", de: "Find Mingming, Bea's cat, somewhere in the barangay." },
  bura3:  { t: "Tatlong Bura", en: "Three Erasers", from: "Ate Mayumi", d: "Talunin ang 3 Bura sa Lagusan ng Pagbati.", de: "Defeat 3 Bura in the Greeting Tunnel.", need: 3, cnt: "bura" },
  migo1:  { t: "Turuan si Migo", en: "Teach Migo", from: "Migo", d: "Sagutin nang tama ang 4 na tanong para turuan si Migo.", de: "Answer 4 questions right to help Migo learn." },
  benbat: { t: "Ang Boses ni Mang Ben", en: "Mang Ben's Voice", from: "Mang Ben", d: "Hanapin ang 'Kahon ng Boses' sa Lagusan.", de: "Find the 'Voice Box' data chest in the Tunnel." },
  mangga: { t: "Ilang Mangga?", en: "How Many Mangoes?", from: "Aling Nena", d: "Tulungan si Aling Nena na magbilang ng mangga.", de: "Help Aling Nena count her mangoes." },
  scan1:  { t: "Pag-aaral ng Kidlatik", en: "Studying Kidlatik", from: "Ate Mayumi", d: "I-scan ang Kidlatik hanggang 100%.", de: "Scan Kidlatik to 100%." },
  sukli:  { t: "Ang Tamang Sukli", en: "The Right Change", from: "Mang Tomas", d: "Tulungan si Mang Tomas sa sukli ng mga mamimili.", de: "Help Mang Tomas give customers the right change." },
};
