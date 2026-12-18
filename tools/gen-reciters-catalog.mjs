// بيولّد assets/reciters-catalog.json من قائمة الموقع نفسها + إصدارات رمضان
// عشان التطبيق يقرا نفس القائمة ويضيف أي قارئ جديد أوتوماتيك
import fs from "node:fs";

const html = fs.readFileSync("index.html", "utf8");
const start = html.indexOf("const extraCuratedReciters = [");
if (start < 0) throw new Error("extraCuratedReciters not found");
const open = html.indexOf("[", start);
let d = 0, end = -1;
for (let i = open; i < html.length; i++) {
  const c = html[i];
  if (c === "[") d++;
  else if (c === "]") { d--; if (!d) { end = i; break; } }
}
const curated = eval("(" + html.slice(open, end + 1) + ")");

const out = [];
for (const r of curated) {
  const e = { name: r.name, riwaya: r.riwaya || "", server: r.server || "", fallbackServers: r.fallbackServers || [] };
  if (r.surahs && r.surahs.length) e.surahs = r.surahs;
  if (r.tracks && r.tracks.length) e.tracks = r.tracks.map(t => ({ name: t.name, url: t.url }));
  if (r.urlMap && Object.keys(r.urlMap).length) e.urlMap = r.urlMap;
  if (r.editionLabel) e.editionLabel = r.editionLabel;
  if (r.browser) e.browser = true;
  out.push(e);
}

const ed = JSON.parse(fs.readFileSync("assets/yasser-editions.json", "utf8"));
for (const y of ed.editions || []) {
  const tracks = [];
  for (const g of y.groups || []) for (const t of g.tracks || []) tracks.push({ name: t.name, url: t.url });
  out.push({
    name: "ياسر الدوسري — رمضان " + y.year + " هـ",
    riwaya: "رمضان " + y.year + " هـ",
    server: "",
    fallbackServers: [],
    ramadanYear: y.year,
    editionLabel: "رمضان " + y.year + " هـ",
    tracks
  });
}

fs.writeFileSync("assets/reciters-catalog.json", JSON.stringify(out, null, 1));
console.log("entries", out.length, "curated", curated.length, "ramadan", out.length - curated.length);
