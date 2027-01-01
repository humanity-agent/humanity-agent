// The pages that say what gets in are made from the newest standard of each shelf under
// /pipeline/standards, so a new version changes the page and nothing is written twice.
const files = import.meta.glob<string>("../../../pipeline/standards/*/*.md", { query: "?raw", import: "default", eager: true });

export interface Question { id: string; text: string; kind: string; by: string; answers: string; how: string[] }

const num = (v: string) => v.split(".").map(Number);
function newer(a: string, b: string) {
  const x = num(a), y = num(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

export function standard(shelf: string) {
  const all = Object.keys(files)
    .map(path => ({ path, m: path.match(/standards\/([^/]+)\/([\d.]+)\.md$/) }))
    .filter(x => x.m?.[1] === shelf)
    .map(x => ({ path: x.path, version: x.m![2] }))
    .sort((a, b) => newer(a.version, b.version));
  const last = all.at(-1);
  if (!last) throw new Error(`no standard for ${shelf}`);
  const text = files[last.path].replace(/\r\n/g, "\n");
  const part = (title: string) => text.split(`\n## ${title}\n`)[1]?.split("\n## ")[0].trim() ?? "";

  const questions: Question[] = part("Questions").split(/^### /m).filter(Boolean).map(block => {
    const [head, ...rest] = block.trim().split("\n");
    const line = (label: string) => rest.find(l => l.startsWith(`- ${label}: `))?.slice(label.length + 4) ?? "";
    const h = head.match(/^(\w+)\. (.*)$/);
    const k = line("Kind").match(/^(.*)\. Answered by (.*)\.$/);
    if (!h || !k) throw new Error(`cannot read a question in ${last.path}: ${head}`);
    return { id: h[1], text: h[2], kind: k[1], by: k[2], answers: line("Answers"), how: [line("How to judge"), line("Also passes when")].filter(Boolean) };
  });

  const end = part("How the answers become a suggestion").split("```")[0].trim().split(/\n\n/);
  const rules = end.filter(p => p.startsWith("- ")).flatMap(p => p.split("\n").map(l => l.slice(2)));
  const prose = end.filter(p => !p.startsWith("- "));
  if (!questions.length || !rules.length || prose.length !== 2) throw new Error(`the shape of ${last.path} has changed`);

  return {
    version: last.version,
    draft: text.match(/^\*\*Draft\.\*\* (.*)$/m)?.[1] ?? "",
    told: part("What a reading is told"),
    questions, rules, order: prose[0], after: prose[1],
    file: `pipeline/standards/${shelf}/${last.version}.md`,
  };
}

// "pass: ... fail: ..." reads better with one line for each answer
export const byAnswer = (how: string) =>
  how.split(/(?<=^|[.)] )(?=(?:pass|fail|unverified|different|announcement|[012]): )/).map(l => l.trim()).filter(Boolean);
export const named = (l: string) => esc(l).replace(/^(pass|fail|unverified|different|announcement|[012]): /, "<b>$1:</b> ");

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const bold = (s: string) => esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
