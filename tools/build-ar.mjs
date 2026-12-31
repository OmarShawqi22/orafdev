/*
  Builds the Arabic pages from the English ones.

    node tools/build-ar.mjs

  English lives in index.html, privacy.html and work/*.html. The Arabic text lives in assets/js/i18n.js, keyed by the
  English text. This script puts the two together and writes real Arabic pages under /ar/ (so Google can index them and a
  link opens in Arabic), the few Arabic strings main.js needs (assets/js/ar.js), and sitemap.xml.

  Run it after every change to an English page, to i18n.js or to the text in main.js. Do not edit /ar/ or ar.js by hand.
  It stops with a list when an English text has no Arabic version.
*/
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const SITE = "https://orafdev.tech";
const read = (f) => readFileSync(ROOT + f, "utf8").replace(/\r\n/g, "\n");
const changed = [];
const write = (f, s) => {
  let old = ""; try { old = read(f); } catch {}
  if (old !== s) { writeFileSync(ROOT + f, s); changed.push(f); }
};

/* ---------- dictionary ---------- */
const src = read("assets/js/i18n.js");
const from = src.indexOf("const AR = {") + "const AR = ".length, to = src.indexOf("\n  };", from) + 4;
const AR = vm.runInNewContext(`(${src.slice(from, to)})`);
const norm = (s) => s.replace(/\s+/g, " ").trim();
const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const encode = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Names and marks that stay as they are in Arabic */
const KEEP = /^(ORAFDEV|Orafdev|CarHub|AIU Shop|Alttor\.CEGS|Deep Focus|Israf Guard|OZO Store|Bazario|WhatsApp|LinkedIn|Facebook|Instagram|React, Vite|React|Vite|Next\.js|Supabase|Django|JavaScript|REST APIs|Docker|SQL|GraphQL|Crunchbase|EN · عربي|@orafdev|(Alttor\.CEGS|Deep Focus|Israf Guard|OZO Store) \| ORAFDEV|[\w.+-]+@[\w.-]+|[^A-Za-z]*|v?\d[\w./]*)$/;
const missing = new Map();
const tr = (en, where) => {
  const key = norm(decode(en));
  if (!key) return en;
  if (AR[key] !== undefined) return en.match(/^\s*/)[0] + encode(AR[key]) + en.match(/\s*$/)[0];
  if (!KEEP.test(key) && /[A-Za-z]{2}/.test(key)) missing.set(key, where);
  return en;
};

/* ---------- pages ---------- */
const pages = ["index.html", "privacy.html", ...readdirSync(ROOT + "work").filter((f) => f.endsWith(".html") && !/http-equiv="refresh"/.test(read("work/" + f))).map((f) => "work/" + f)];
const urlOf = (f, ar) => `${SITE}/${ar ? "ar/" : ""}${f === "index.html" ? "" : f}`;
const alternates = (f) => `<link rel="alternate" hreflang="en" href="${urlOf(f)}">\n  <link rel="alternate" hreflang="ar" href="${urlOf(f, true)}">\n  <link rel="alternate" hreflang="x-default" href="${urlOf(f)}">`;

/* English pages: canonical, then the two languages. prefs.js reads the Arabic address, so it must come before it. */
for (const f of pages) {
  let s = read(f).replace(/\n  <link rel="alternate" hreflang="[^"]*" href="[^"]*">/g, "");
  s = s.replace(/(<link rel="canonical" href="[^"]*">)/, `$1\n  ${alternates(f)}`);
  write(f, s);
}

/* Links and files: everything on an Arabic page is addressed from the root; pages lead to their Arabic versions */
const NOT_PAGES = /^\/(assets|favicon|apple-touch-icon|site\.webmanifest|ar\/)/;
function address(v, f) {
  if (/^(https?:|mailto:|tel:|data:|#)/.test(v)) return v;
  const abs = new URL(v, `http://x/${f}`); const p = abs.pathname + abs.search + abs.hash;
  return NOT_PAGES.test(p) ? p : "/ar" + p.replace(/^\/index\.html/, "/");
}
const ATTR_TEXT = ["placeholder", "aria-label", "alt", "title"];
function tag(raw, f) {
  let out = raw;
  if (/^<a [^>]*data-lang-link/.test(raw)) return raw.replace(/href="[^"]*"/, `href="${f === "index.html" ? "/" : "/" + f}"`).replace(/hreflang="ar" lang="ar"/, 'hreflang="en" lang="en"').replace(/aria-label="[^"]*"/, 'aria-label="EN: English version"');
  for (const a of ATTR_TEXT) out = out.replace(new RegExp(`(\\s${a}=")([^"]*)(")`), (_, x, v, y) => x + tr(v, f).replace(/"/g, "&quot;") + y);
  out = out.replace(/(\s(?:href|src|poster)=")([^"]*)(")/g, (_, x, v, y) => x + address(v, f) + y);
  out = out.replace(/(\ssrcset=")([^"]*)(")/g, (_, x, v, y) => x + v.split(",").map((p) => { const [u, ...r] = p.trim().split(/\s+/); return [address(u, f), ...r].join(" "); }).join(", ") + y);
  return out;
}
const head = (raw, f) => {
  if (/^<html/.test(raw)) return raw.replace('lang="en"', 'lang="ar" dir="rtl"');
  if (/^<meta (name="description"|property="og:(title|description|image:alt)")/.test(raw)) return raw.replace(/(content=")([^"]*)(")/, (_, x, v, y) => x + tr(v, f).replace(/"/g, "&quot;") + y);
  if (/^<meta property="og:url"/.test(raw)) return raw.replace(/content="[^"]*"/, `content="${urlOf(f, true)}"`);
  if (/^<meta property="og:locale"/.test(raw)) return raw.replace("en_US", "ar_AR");
  if (/^<meta property="og:locale:alternate"/.test(raw)) return raw.replace("ar_AR", "en_US");
  if (/^<link rel="canonical"/.test(raw)) return raw.replace(/href="[^"]*"/, `href="${urlOf(f, true)}"`);
  if (/^<link rel="alternate"/.test(raw)) return raw;
  if (/^<body/.test(raw)) return raw.replace(/ data-root="[^"]*"/, "").replace("<body", '<body data-root="/"');
  return null;
};
const jsonld = (raw, f) => raw.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, x, body, y) => {
  const walk = (v) => Array.isArray(v) ? v.map(walk) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, walk(w)])) : typeof v !== "string" ? v : AR[norm(v)] ?? (v.startsWith(`${SITE}/work/`) ? v.replace(`${SITE}/`, `${SITE}/ar/`) : v === `${SITE}/#faq` ? `${SITE}/ar/#faq` : v);
  return x + "\n" + JSON.stringify(walk(JSON.parse(body)), null, 1) + "\n  " + y;
});

/* Arabic visitors meet an Arabic project first: Alttor.CEGS opens the deck, shown in Arabic */
function arabicFirst(html) {
  const cards = html.match(/<article class="panel"[\s\S]*?<\/article>/g);
  const order = [...cards.filter((c) => c.includes('data-project="attoor"')), ...cards.filter((c) => !c.includes('data-project="attoor"'))];
  let i = 0;
  return html.replace(/<article class="panel"[\s\S]*?<\/article>/g, () => { const c = order[i++]; return c.replace(/(<span class="panel-num"[^>]*>)\d+/, (_, x) => x + String(i).padStart(2, "0")); })
    .replace(/<img src="[^"]*attoor-light\.webp"[^>]*>/, (t) => t.replace(/attoor-light(?=-w800|\.webp)/g, "attoor-light-ar").replace(/alt="[^"]*"/, `alt="${AR["Alttor.CEGS website in Arabic, light mode"]}"`));
}

for (const f of pages) {
  const s = read(f);
  // comments, scripts, styles and drawings pass through whole; the rest is a run of tags and texts
  const parts = s.match(/<!--[\s\S]*?-->|<(script|style|svg|pre)\b[\s\S]*?<\/\1>|<[^>]+>|[^<]+/g);
  let inLang = false;
  let out = parts.map((p) => {
    if (p.startsWith("<!")) return p;
    if (/^<script/.test(p)) {
      if (/i18n\.js/.test(p)) return "";
      if (/ld\+json/.test(p)) return jsonld(p, f);
      return p.replace(/^(<script[^>]*\ssrc=")([^"]*)(")/, (_, x, v, y) => x + address(v, f) + y).replace(/'(?:\.\.\/)?assets\//g, "'/assets/");
    }
    if (/^<svg/.test(p)) return p.replace(/^<svg[^>]*>/, (t) => tag(t, f));
    if (/^<(style|pre)/.test(p)) return p;
    if (p[0] === "<") {
      if (/data-lang-link/.test(p)) inLang = true;
      return head(p, f) ?? tag(p, f);
    }
    if (inLang) { inLang = false; return "EN"; }
    return tr(p, f);
  }).join("");
  out = out.replace(/(\n\s*)(<script src="\/assets\/js\/config\.js[^>]*><\/script>)/, `$1<script src="/assets/js/ar.js?v=@AR@" defer></script>$1$2`);
  out = out.replace(/\s*<span class="line"><span><\/span><\/span>/g, ""); // a title that needs fewer lines in Arabic
  if (f === "index.html") out = arabicFirst(out);
  out = out.replace("<!doctype html>\n", "<!doctype html>\n<!-- Written by tools/build-ar.mjs from the English page. Do not edit by hand. -->\n");
  pages[f] = out;
}

/* ---------- the Arabic strings the scripts use ---------- */
const code = read("assets/js/main.js") + read("assets/js/config.js").replace(/testimonials:[\s\S]*/, "");
const words = {};
const want = (s) => { const k = norm(s); if (AR[k] !== undefined) words[k] = AR[k]; };
for (const m of code.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)) want((m[1] ?? m[2]).replace(/\\(.)/g, "$1"));
for (const m of read("index.html").matchAll(/<(?:option|input type="radio")[^>]*value="([^"]*)"/g)) want(decode(m[1]));
/* every text main.js asks to have translated must be there */
for (const m of read("assets/js/main.js").matchAll(/\b(?:t|say)\((?:'((?:[^'\\]|\\.)+)'|"((?:[^"\\]|\\.)+)")/g)) { const k = norm((m[1] ?? m[2]).replace(/\\(.)/g, "$1")); if (k && AR[k] === undefined) missing.set(k, "main.js"); }
const ar = `/* Written by tools/build-ar.mjs: the Arabic texts main.js needs on the /ar/ pages. The pages themselves are already in Arabic. */
(function () {
  const AR = ${JSON.stringify(words, null, 1)};
  const t = s => AR[s] || s;
  window.I18N = { t, apply() {}, setAttr: (el, n, en) => el.setAttribute(n, t(en)), has: k => !!AR[k], lang: 'ar' };
})();
`;
let h = 0; for (const c of ar) h = (h * 31 + c.charCodeAt(0)) >>> 0;
mkdirSync(ROOT + "ar/work", { recursive: true });
write("assets/js/ar.js", ar);
for (const f of pages) write("ar/" + f, pages[f].replace("@AR@", h.toString(36)));

/* ---------- sitemap ---------- */
const today = new Date().toISOString().slice(0, 10);
let oldMap = ""; try { oldMap = read("sitemap.xml"); } catch {}
const lastmod = (url, file) => changed.includes(file) ? today : (oldMap.match(new RegExp(`<loc>${url.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}</loc>\\s*<lastmod>([^<]*)`)) || [])[1] || today;
const entry = (f, isAr) => {
  const u = urlOf(f, isAr);
  return `  <url>\n    <loc>${u}</loc>\n    <lastmod>${lastmod(u, (isAr ? "ar/" : "") + f)}</lastmod>\n    <xhtml:link rel="alternate" hreflang="en" href="${urlOf(f)}"/>\n    <xhtml:link rel="alternate" hreflang="ar" href="${urlOf(f, true)}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf(f)}"/>\n  </url>`;
};
const listed = pages.filter((f) => f !== "work/ats-matching.html"); // too little to show yet: the page stays, but is not promoted
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${listed.flatMap((f) => [entry(f), entry(f, true)]).join("\n")}\n</urlset>\n`);

console.log(`${pages.length} Arabic pages, ${Object.keys(words).length} script texts. Changed: ${changed.join(", ") || "nothing"}`);
if (missing.size) { console.error(`\nNO ARABIC for ${missing.size} texts:`); for (const [k, w] of missing) console.error(`  [${w}] ${k}`); process.exit(1); }
