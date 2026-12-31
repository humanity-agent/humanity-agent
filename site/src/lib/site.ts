export const SITE = "https://humanity-agent.org";

// the opening paragraph of an entry as plain text, short enough for a search result
export function summary(body: string, max = 158) {
  const first = body.trim().split(/\r?\n\s*\r?\n|\r?\n- /)[0] ?? "";
  const plain = first.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  return stop > 80 ? cut.slice(0, stop + 1) : cut.slice(0, cut.lastIndexOf(" ")) + ".";
}

export const REPO ="https://github.com/humanity-agent/humanity-agent";
export const editUrl = (path: string) => `${REPO}/edit/main/${path}`;
export const newUrl = (dir: string) => `${REPO}/new/main/content/${dir}`;
export const issueUrl = `${REPO}/issues/new`;

export const NAV = [
  { href: "/papers/", label: "Papers" },
  { href: "/glossary/", label: "Glossary" },
  { href: "/events/", label: "Events" },
  { href: "/calls/", label: "Calls" },
  { href: "/lobby/", label: "Lobby" },
  { href: "/infrastructure/", label: "Infrastructure" },
];

// inline Markdown for single-line fields: links and emphasis only
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function inline(s: string) {
  return esc(s)
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/(^|[\s(])(https?:\/\/[^\s)<]+)/g, '$1<a href="$2" rel="noopener">$2</a>');
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function day(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
