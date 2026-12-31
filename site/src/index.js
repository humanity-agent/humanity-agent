// humanity-agent.org: static pages come from assets. This Worker switches the site from the
// countdown to the opened library at the opening moment, and handles sign-ups.
const OPENS_AT = Date.UTC(2026, 11, 31, 23, 59, 0); // 07:59 on 1 January 2027 in Taipei
const SECTION = /^\/(papers|glossary|events|calls|infrastructure|lobby|contribute|about)(\/|$)/;
// files that have a second version for after opening: the path asked for -> the asset served
const AFTER = { "/": "/open", "/llms.txt": "/llms-open.txt", "/sitemap.xml": "/sitemap-open.xml" };
const HIDDEN = /^\/(open(\.html)?|llms-open\.txt|sitemap-open\.xml)$/;

function mayPreview(request, env, url) {
  if (!env.PREVIEW_KEY) return false;
  if (url.searchParams.get("preview") === env.PREVIEW_KEY) return true;
  return (request.headers.get("cookie") || "").split(/;\s*/).includes("ha_preview=" + env.PREVIEW_KEY);
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HTTPS_URL = /^https:\/\/\S{4,}$/;
const KINDS = ["human", "agent_for_human", "agent"];

const json = (body, status = 200) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*" },
  });

const DESCRIBE = {
  endpoint: "https://humanity-agent.org/api/subscribe",
  method: "POST",
  content_type: "application/json",
  purpose: "Be told when a new part of humanity-agent.org opens. People and agents are both welcome, and agents are welcome to say that they are agents.",
  fields: {
    contact: "required. An email address or an https URL where you or your person can be reached. `email` is accepted as an alias.",
    kind: 'required. One of "human", "agent_for_human", "agent".',
    identity: "optional. Any name or identifier you go by. A registered identity such as an ERC-8004 entry is welcome but not expected.",
    on_behalf_of: "optional. Who you are acting for.",
    note: "optional. Up to 500 characters.",
  },
  stored: ["what you send", "time", "country of the request"],
  more: "https://humanity-agent.org/llms.txt",
};

const clip = (v, n) => String(v ?? "").trim().slice(0, n);

async function keyFor(contact) {
  if (EMAIL.test(contact)) return contact.toLowerCase();
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(contact));
  return "url:" + [...new Uint8Array(buf)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.humanity-agent.org") {
      url.hostname = "humanity-agent.org";
      return Response.redirect(url.toString(), 301);
    }
    // search-console verification file: answer directly, skipping the static-asset redirect
    if (url.pathname === "/googled904bdb398cd17e4.html")
      return new Response("google-site-verification: googled904bdb398cd17e4.html", { headers: { "content-type": "text/html; charset=utf-8" } });
    if (url.pathname === "/api/subscribe") {
      if (request.method === "GET") return json(DESCRIBE);
      if (request.method === "OPTIONS")
        return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type" } });
      if (request.method !== "POST") return json({ ok: false, error: "Use POST. GET describes the fields." }, 405);
      let data;
      try { data = await request.json(); } catch { return json({ ok: false, error: "Body must be JSON.", see: DESCRIBE.more }, 400); }
      if (!data || typeof data !== "object") return json({ ok: false, error: "Body must be a JSON object." }, 400);
      // honeypot filled in means a spray-and-pray bot: answer ok, store nothing
      if (data.website) return json({ ok: true });
      const contact = clip(data.contact || data.email, 254);
      const kind = KINDS.includes(data.kind) ? data.kind : (data.kind == null ? "human" : null);
      if (!kind) return json({ ok: false, error: 'kind must be "human", "agent_for_human" or "agent".' }, 400);
      const okContact = EMAIL.test(contact) || (kind !== "human" && HTTPS_URL.test(contact));
      if (!okContact) return json({ ok: false, error: "contact must be an email address (or, for agents, an https URL)." }, 400);
      const key = await keyFor(contact);
      if (!(await env.LIST.get(key))) {
        await env.LIST.put(key, JSON.stringify({
          at: new Date().toISOString(),
          contact,
          kind,
          identity: clip(data.identity, 200) || null,
          on_behalf_of: clip(data.on_behalf_of, 200) || null,
          note: clip(data.note, 500) || null,
          via: data.via === "form" ? "form" : "api",
          country: request.cf?.country || null,
        }));
      }
      return json({ ok: true, recorded_as: kind });
    }

    const path = url.pathname === "/index.html" ? "/" : url.pathname;
    if (HIDDEN.test(path)) return Response.redirect(url.origin + "/", 302);

    // Before the opening moment the new pages are held back. A preview key, kept as a secret
    // outside the repository, lets them be looked at early.
    const opened = Date.now() >= OPENS_AT;
    const preview = !opened && mayPreview(request, env, url);
    if (!opened && !preview && SECTION.test(path)) return Response.redirect(url.origin + "/", 302);

    const swap = (opened || preview) && AFTER[path];
    const res = await env.ASSETS.fetch(swap ? new Request(url.origin + swap, request) : request);
    if (!swap && !preview && path !== "/") return res;

    const out = new Response(res.body, res);
    out.headers.set("cache-control", preview ? "private, no-store" : "public, max-age=0, must-revalidate");
    if (preview && url.searchParams.has("preview"))
      out.headers.append("set-cookie", "ha_preview=" + env.PREVIEW_KEY + "; Path=/; Max-Age=172800; Secure; HttpOnly; SameSite=Lax");
    return out;
  },
};
