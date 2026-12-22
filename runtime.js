// WarungAgent browser runtime — executes the published agent network in-page.
// Deterministic specialist agents over published catalog data; optional BYOK LLM
// can be configured by the visitor (key stays in page memory, never sent to us).
const CATALOG = [
  { name: "beras 5kg", price: 68000, stock: 14, threshold: 5 },
  { name: "minyak goreng 1L", price: 18500, stock: 3, threshold: 6 },
  { name: "gula pasir 1kg", price: 17500, stock: 22, threshold: 8 },
  { name: "telur 1kg", price: 27000, stock: 9, threshold: 6 },
  { name: "kopi sachet", price: 1500, stock: 120, threshold: 40 },
  { name: "mie instan", price: 3500, stock: 4, threshold: 24 }
];
const idr = n => "Rp" + n.toLocaleString("id-ID");
const find = q => CATALOG.find(i => q.toLowerCase().includes(i.name.split(" ")[0]));

export function validateNetwork(net) {
  const names = new Set(net.tools.map(t => t.name));
  if (names.size !== net.tools.length) throw new Error("duplicate agent name");
  if (!names.has(net.metadata.front_agent)) throw new Error("invalid front agent");
  for (const t of net.tools) for (const ref of t.tools)
    if (!names.has(ref) && !ref.startsWith("http")) throw new Error("missing agent ref: " + ref);
  return true;
}

const agents = {
  price_agent(q) { const i = find(q); return i ? `${i.name}: ${idr(i.price)}` : "Item itu tidak ada di katalog terbit. Coba: " + CATALOG.map(c => c.name).join(", "); },
  stock_agent(q) { const i = find(q); if (!i) return "Item tidak ditemukan di katalog.";
    return i.stock < i.threshold ? `${i.name}: stok ${i.stock} — DI BAWAH ambang ${i.threshold}, pesan lagi ${2 * i.threshold - i.stock}.` : `${i.name}: stok ${i.stock}, aman.`; },
  promo_agent(q) { const items = CATALOG.filter(i => q.toLowerCase().includes(i.name.split(" ")[0]));
    if (!items.length) return "Sebutkan item untuk paket, mis. 'paket beras gula kopi'.";
    const total = items.reduce((s, i) => s + i.price, 0);
    return "Paket: " + items.map(i => `${i.name} ${idr(i.price)}`).join(" + ") + ` = ${idr(total)} (harga katalog persis, tanpa diskon karangan).`; }
};

export function runFrontAgent(q) {
  const s = q.toLowerCase();
  const route = /stok|stock|habis|tersedia/.test(s) ? "stock_agent"
    : /paket|promo|bundle|diskon/.test(s) ? "promo_agent" : "price_agent";
  return { agent: route, answer: agents[route](q) };
}

if (typeof document !== "undefined") {
  fetch("./agent-network.json").then(r => r.json()).then(net => {
    validateNetwork(net);
    document.getElementById("net").textContent =
      net.metadata.name + " · front agent: " + net.metadata.front_agent + " · agents: " + net.tools.map(t => t.name).join(", ");
  }).catch(e => document.getElementById("net").textContent = "Network error: " + e.message);
  document.getElementById("ask").addEventListener("click", () => {
    const q = document.getElementById("q").value;
    const r = runFrontAgent(q);
    document.getElementById("out").textContent = "[" + r.agent + "] " + r.answer;
  });
}
