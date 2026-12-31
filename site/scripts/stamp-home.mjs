// Writes the current shelf counts and the short lists under each tab into the built home page.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const SHOWN = 12; // rows under each tab; the rest are on the shelf's own page
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = iso => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

// front matter here is one `key: value` per line, with strings written as JSON
function entries(dir) {
  const base = new URL(`../../content/${dir}/`, import.meta.url);
  return readdirSync(base).filter(f => f.endsWith(".md")).map(f => {
    const head = readFileSync(new URL(f, base), "utf8").split("---")[1] ?? "";
    const data = { id: f.slice(0, -3).toLowerCase() };
    for (const line of head.split(/\r?\n/)) {
      const m = line.match(/^(\w+): (.*)$/);
      if (m) { try { data[m[1]] = JSON.parse(m[2]); } catch { data[m[1]] = m[2]; } }
    }
    return data;
  });
}
const rows = (list, href, left, title) =>
  list.slice(0, SHOWN).map(e => `<a href="${href(e)}"><small>${esc(left(e))}</small><span>${esc(title(e))}</span></a>`).join("");

const papers = entries("papers").sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
const glossary = entries("glossary").sort((a, b) => a.order - b.order);
const events = entries("events").sort((a, b) => b.date.localeCompare(a.date));
const calls = JSON.parse(readFileSync(new URL("../../content/calls.json", import.meta.url), "utf8")).calls;

const lists = {
  papers: rows(papers, e => `/papers/${e.id}/`, e => `${e.year} ${e.field}`, e => e.title),
  glossary: rows(glossary, e => `/glossary/${e.id}/`, e => e.group, e => e.title),
  events: rows(events, e => `/events/${e.id}/`, e => /^\d{4}-\d{2}-\d{2}$/.test(e.dateLabel) ? day(e.date) : e.dateLabel, e => e.title),
  calls: rows(calls, e => `/calls/#${e.id}`, e => `Due ${day(e.deadline)}`, e => e.title),
};
const counts = { PAPERS: papers.length, GLOSSARY: glossary.length, EVENTS: events.length, CALLS: calls.length };

const file = new URL("../dist/open.html", import.meta.url);
let html = readFileSync(file, "utf8");
for (const [key, n] of Object.entries(counts)) html = html.replaceAll(`__N_${key}__`, String(n));
for (const [key, list] of Object.entries(lists)) html = html.replace(`<!--LIST:${key}-->`, list);
if (/__N_[A-Z]+__|<!--LIST:/.test(html)) throw new Error("a count or a list was not filled in");
writeFileSync(file, html);
// every entry has its own page, so every entry goes in the sitemap
const map = new URL("../dist/sitemap-open.xml", import.meta.url);
const urls = [...papers.map(e => `papers/${e.id}`), ...glossary.map(e => `glossary/${e.id}`), ...events.map(e => `events/${e.id}`)]
  .map(p => `  <url><loc>https://humanity-agent.org/${p}/</loc><lastmod>2027-01-01</lastmod></url>`).join("\n");
writeFileSync(map, readFileSync(map, "utf8").replace("</urlset>", urls + "\n</urlset>"));
console.log("home page:", JSON.stringify(counts));
