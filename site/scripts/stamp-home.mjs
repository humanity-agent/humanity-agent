// Writes the current number of entries on each shelf into the built home page.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const count = dir => readdirSync(new URL(`../../content/${dir}/`, import.meta.url)).filter(f => f.endsWith(".md")).length;
const calls = JSON.parse(readFileSync(new URL("../../content/calls.json", import.meta.url), "utf8")).calls.length;
const values = { PAPERS: count("papers"), GLOSSARY: count("glossary"), EVENTS: count("events"), CALLS: calls };

const file = new URL("../dist/open.html", import.meta.url);
let html = readFileSync(file, "utf8");
for (const [key, n] of Object.entries(values)) html = html.replaceAll(`__N_${key}__`, String(n));
if (/__N_[A-Z]+__/.test(html)) throw new Error("a shelf count was not filled in");
writeFileSync(file, html);
console.log("home page counts:", JSON.stringify(values));
