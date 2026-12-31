// Draws one share image (1200x630) for every entry, after the site is built.
// Output: dist/og/<shelf>/<id>.jpg. Run by `npm run build`.
// `node scripts/og.mjs --only papers/some-id,glossary/other-id` draws just those.
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import wawoff2 from "wawoff2";

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, "..");
const content = join(site, "..", "content");
const out = join(site, "dist", "og");

const GROUND = "#0b0b0c", INK = "#ece6da", GOLD = "#e2a85a", DIM = "rgba(236,230,218,.68)";
const W = 1200, H = 630, STRIP = 380;

const font = async (pkg, file) => Buffer.from(await wawoff2.decompress(readFileSync(join(site, "node_modules", "@fontsource", pkg, "files", file))));
const fonts = [
  { name: "Bricolage", weight: 500, style: "normal", data: await font("bricolage-grotesque", "bricolage-grotesque-latin-500-normal.woff2") },
  { name: "Bricolage", weight: 500, style: "normal", data: await font("bricolage-grotesque", "bricolage-grotesque-latin-ext-500-normal.woff2") },
  { name: "Mono", weight: 400, style: "normal", data: await font("jetbrains-mono", "jetbrains-mono-latin-400-normal.woff2") },
  { name: "Mono", weight: 400, style: "normal", data: await font("jetbrains-mono", "jetbrains-mono-latin-ext-400-normal.woff2") },
];

// The right-hand strip is a slice of the painting used across the site.
const strip = await sharp(join(site, "public", "art", "hero.jpg"))
  .extract({ left: 650, top: 90, width: 400, height: 663 }) // the walker with the lantern and the figure behind
  .resize({ width: STRIP * 2, height: H * 2, fit: "cover" })
  .jpeg({ quality: 82 }).toBuffer();
const stripUri = "data:image/jpeg;base64," + strip.toString("base64");

function frontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const data = {};
  if (!m) return data;
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i < 1) continue;
    const raw = line.slice(i + 1).trim();
    try { data[line.slice(0, i).trim()] = JSON.parse(raw); } catch { data[line.slice(0, i).trim()] = raw; }
  }
  return data;
}

const SHELVES = {
  glossary: { label: "Glossary", line: d => d.group },
  events: { label: "Event", line: d => [d.dateLabel, d.who].filter(Boolean).join(", ") },
  papers: { label: "Paper", line: d => [d.field, d.year].filter(Boolean).join(", ") },
};

const size = t => (t.length <= 28 ? 86 : t.length <= 52 ? 70 : t.length <= 90 ? 56 : t.length <= 130 ? 46 : 40);
const el = (type, style, children) => ({ type, props: { style, children } });

function card(shelf, d) {
  const s = SHELVES[shelf];
  const title = String(d.title);
  return el("div", { width: W, height: H, display: "flex", background: GROUND, color: INK, fontFamily: "Bricolage" }, [
    el("div", { width: W - STRIP - 112, height: H - 120, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 40px 56px 72px" }, [
      el("div", { display: "flex", fontFamily: "Mono", fontSize: 24, letterSpacing: 2.4, textTransform: "uppercase", color: GOLD }, s.label),
      el("div", { display: "flex", flexDirection: "column" }, [
        el("div", { display: "flex", fontSize: size(title), lineHeight: 1.06, letterSpacing: -1.4, fontWeight: 500 }, title),
        el("div", { display: "flex", marginTop: 26, fontSize: 28, lineHeight: 1.3, color: DIM }, String(s.line(d) ?? "")),
      ]),
      el("div", { display: "flex", fontFamily: "Mono", fontSize: 22, letterSpacing: 0.6, color: DIM }, "humanity-agent.org"),
    ]),
    el("div", { width: STRIP, height: H, display: "flex", position: "relative" }, [
      { type: "img", props: { src: stripUri, width: STRIP, height: H, style: { width: STRIP, height: H } } },
      el("div", { position: "absolute", left: 0, top: 0, width: 150, height: H, display: "flex", backgroundImage: "linear-gradient(to right, #0b0b0c, rgba(11,11,12,0))" }, []),
    ]),
  ]);
}

const only = (() => { const i = process.argv.indexOf("--only"); return i > 0 ? new Set(process.argv[i + 1].split(",")) : null; })();
let n = 0, bytes = 0;
for (const shelf of Object.keys(SHELVES)) {
  mkdirSync(join(out, shelf), { recursive: true });
  for (const f of readdirSync(join(content, shelf)).filter(x => x.endsWith(".md"))) {
    const id = f.slice(0, -3);
    if (only && !only.has(`${shelf}/${id}`)) continue;
    const svg = await satori(card(shelf, frontMatter(readFileSync(join(content, shelf, f), "utf8"))), { width: W, height: H, fonts });
    const png = new Resvg(svg, { fitTo: { mode: "width", value: W } }).render().asPng();
    const jpg = await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
    writeFileSync(join(out, shelf, `${id}.jpg`), jpg);
    n++; bytes += jpg.length;
  }
}
console.log(`share images: ${n} drawn, ${(bytes / 1024).toFixed(0)} KB in all`);
