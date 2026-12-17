// The words on the page. Two jobs:
//   wording(q)  checks what a program can measure about reading speed and plain words, before the page opens: the glance budget
//               (references/craft.md, "Words: a glance budget"), words that point instead of naming ("Name it, do not point"), names from code and abbreviations with no meaning in terms, and the terms themselves.
//   readout(q)  prints what the page shows at a glance and nothing else, for the five-second test (SKILL.md, step 3).
// A made-up phrase that reads like normal language is beyond a program; the five-second test is for that.
import { makeT, pickLang, strings } from "./i18n.mjs";

// Character limits per field. Korean, Japanese and Chinese pack more meaning into a character, so their limits are lower.
export const LIMITS = {
  cjk: { q: 40, why: 50, label: 16, if: 30, recWhy: 50, about: 100, then: 80, cost: 50, risk: 60, more: 400, glance: 150 },
  latin: { q: 90, why: 110, label: 32, if: 70, recWhy: 110, about: 220, then: 170, cost: 110, risk: 130, more: 800, glance: 320 },
};
const CJK = new Set(["ko", "ja", "zh"]);
export const limitsFor = (lang) => LIMITS[CJK.has(String(lang || "en").toLowerCase().split(/[-_]/)[0]) ? "cjk" : "latin"];
// Letters-only words most readers know. Anything else in capitals, or written like a name in code, needs a line in terms.
const KNOWN = new Set(["AI", "UI", "OK", "URL", "ID", "PDF", "CSV", "FAQ", "USB", "PC", "TV", "SMS", "GPS", "PNG", "JPG", "iPhone", "iPhones", "iPad", "iPads", "iOS", "macOS", "eBay"]);
const MAX_TERMS = 3;
const len = (s) => [...String(s ?? "").trim()].length;

const decode = (s) =>
  s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&");
// The words inside a piece of html, in order, one line per block. Style, script and tags are not words.
export const htmlText = (h) =>
  decode(
    String(h)
      .replace(/<(style|script)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\s*\/?>|<\/(div|p|li|tr|h[1-6]|ul|ol|table|section|figure|button)>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean);

// What a question shows before Details is pressed, in screen order: [{ at, field, text }].
export function glance(d) {
  const L = [];
  const put = (at, field, text) => typeof text === "string" && text.trim() && L.push({ at, field, text: text.trim() });
  put("q", "q", d.q);
  put("why", "why", d.why);
  (d.type === "multi" ? d.items : d.options)?.forEach?.((o, i) => {
    const at = `${d.type === "multi" ? "items" : "options"}[${i}]`;
    put(`${at}.label`, "label", o?.label);
    put(`${at}.if`, "if", o?.if);
  });
  put("recWhy", "recWhy", d.recWhy);
  return L;
}
// Everything else the person can see on a question: Details and the words drawn in html pictures.
function folded(d) {
  const L = [];
  const put = (at, field, text) => typeof text === "string" && text.trim() && L.push({ at, field, text: text.trim() });
  put("more", "more", d.more);
  (d.type === "multi" ? d.items : d.options)?.forEach?.((o, i) => {
    const at = `${d.type === "multi" ? "items" : "options"}[${i}]`;
    for (const f of ["then", "cost", "risk"]) put(`${at}.${f}`, f, o?.[f]);
    const v = o?.visual;
    if (v?.type === "html") htmlText(v.html).forEach((t) => put(`${at}.visual.html`, "html", t));
    if (v?.type === "color") put(`${at}.visual.text`, "html", v.text);
  });
  return L;
}

const termWords = (d, q) => [...(Array.isArray(q.terms) ? q.terms : []), ...(Array.isArray(d.terms) ? d.terms : [])].map((t) => String(t?.[0] ?? "").toLowerCase()).filter(Boolean);
// A word written like code or an abbreviation: DM, API, session_relay, pendingFile, notes.md.
export function codeWords(text) {
  const found = new Set();
  for (const m of text.matchAll(/\b[A-Z]{2,}[A-Za-z]*\b|\b[a-z]+(?:_[a-z0-9]+)+\b|\b[a-z]+[A-Z][A-Za-z]*\b|\b[\w-]+\.(?:json|md|mjs|js|ts|tsx|py|html|css|sh|yml|yaml)\b/g)) {
    if (!KNOWN.has(m[0])) found.add(m[0]);
  }
  return [...found];
}

// Words that point at something instead of naming it: "these two", "the folder above", "what you said". Each language keeps its own
// patterns in its locale file: check.near is checked on what the screen shows at a glance (one short line has nothing earlier to point
// back to), check.far everywhere (it points back into a conversation the reader has not seen). Languages without patterns skip it.
const pointCache = new Map();
function pointers(lang) {
  const l = pickLang(lang);
  if (!pointCache.has(l)) {
    const S = strings(l);
    const re = (k) => (S[k] ? new RegExp(S[k], "giu") : null);
    pointCache.set(l, { near: re("check.near"), far: re("check.far") });
  }
  return pointCache.get(l);
}
export function pointing(text, re) {
  if (!re) return [];
  return [...String(text).matchAll(re)].map((m) => m[1].trim()).filter(Boolean);
}

function checkTerms(list, at, p, texts) {
  for (const t of list) {
    if (!Array.isArray(t) || t.length !== 2 || !String(t[0] ?? "").trim() || !String(t[1] ?? "").trim()) {
      p.push(`${at} each term is a pair: ["word", "meaning"]`);
      continue;
    }
    const [w, m] = t.map(String);
    if (m.trim().length < 6 || (m.toLowerCase().includes(w.toLowerCase()) && m.length < w.length * 3)) p.push(`${at} the meaning of "${w}" must explain it in other words, not repeat it`);
    else if (texts && !texts.some((x) => x.text.toLowerCase().includes(w.toLowerCase()))) p.push(`${at} the term "${w}" is not used on this question; remove it`);
  }
}

// Problems with the words, as lines for the writer to fix. Empty when there is nothing a program can find.
export function wording(q) {
  const p = [];
  const lim = limitsFor(q.lang);
  const over = (at, field, text) => len(text) > lim[field] && p.push(`${at}: ${len(text)} characters, over the limit of ${lim[field]} for ${field} ("${String(text).slice(0, 24)}…"). Say less, or move it under Details (then, cost, risk, more)`);
  if (q.terms != null) {
    if (!Array.isArray(q.terms)) p.push("terms (top level) must be a list of [word, meaning] pairs");
    else checkTerms(q.terms, "terms", p, null);
  }
  if (q.about != null) over("about", "about", q.about);
  for (const d of q.decisions || []) {
    if (!d || typeof d !== "object") continue;
    const at = `[${d.id ?? "no id"}]`;
    const seen = glance(d);
    const rest = folded(d);
    for (const x of seen) over(`${at} ${x.at}`, x.field, x.text);
    for (const x of rest) if (lim[x.field]) over(`${at} ${x.at}`, x.field, x.text);
    const total = seen.reduce((n, x) => n + len(x.text), 0);
    if (total > lim.glance)
      p.push(`${at} the screen shows ${total} characters before Details; the glance budget is ${lim.glance}. Cut options, shorten labels and cues, or move background to about or more`);
    const own = Array.isArray(d.terms) ? d.terms : d.terms == null ? [] : (p.push(`${at} terms must be a list of [word, meaning] pairs`), []);
    if (own.length > MAX_TERMS) p.push(`${at} ${own.length} terms: more than ${MAX_TERMS} words needing an explanation means the question is too hard to read at a glance. Use everyday words`);
    checkTerms(own, at, p, [...seen, ...rest]);
    const terms = termWords(d, q);
    const flagged = new Map();
    for (const x of [...seen, ...rest])
      for (const w of codeWords(x.text)) {
        const lw = w.toLowerCase();
        if (!terms.some((t) => t.length > 1 && (t === lw || lw.startsWith(t) || t.includes(lw))) && !flagged.has(w)) flagged.set(w, x.at);
      }
    for (const [w, where] of flagged) p.push(`${at} "${w}" (${where}) is written like code or an abbreviation. Say it in everyday words, or add it to terms with a meaning`);
    const pt = pointers(q.lang);
    const pointed = new Map();
    for (const x of seen) for (const w of [...pointing(x.text, pt.near), ...pointing(x.text, pt.far)]) if (!pointed.has(w)) pointed.set(w, x.at);
    for (const x of rest) for (const w of pointing(x.text, pt.far)) if (!pointed.has(w)) pointed.set(w, x.at);
    for (const [w, where] of pointed)
      p.push(`${at} "${w}" (${where}) points at something instead of naming it, and the reader has not seen this conversation. Write the thing's own name: the file, the folder with its path, the screen, the option's label`);
    // Cues that say the same thing do not help anyone choose.
    const cues = ((d.type === "multi" ? d.items : d.options) || []).map((o) => String(o?.if ?? "").trim().toLowerCase()).filter(Boolean);
    if (new Set(cues).size < cues.length) p.push(`${at} two options have the same "if" cue; a cue must say what makes that option the right one`);
  }
  return p;
}

// What the page shows at a glance, numbered, one line each: the words a reader who knows nothing gets for the five-second test.
// Built-in words the page adds (the recommendation badge, "options are close", "cannot be undone") are included, in the page's language.
function lines(q) {
  const t = makeT(pickLang(q.lang));
  const rows = [];
  if (q.title) rows.push({ at: "title", text: String(q.title) });
  if (q.about) rows.push({ at: "about", text: String(q.about) });
  for (const [w, m] of Array.isArray(q.terms) ? q.terms : []) rows.push({ at: "terms", text: `${w} — ${m}` });
  (q.decisions || []).forEach((d, i) => {
    rows.push({ heading: `Q${i + 1}: ${d.q ?? d.id}` });
    if (d.door === "one-way") rows.push({ at: `[${d.id}] door`, text: t("door.oneWay") });
    if (d.type === "multi") rows.push({ at: `[${d.id}] type`, text: t("multi.chip") });
    if (d.close) rows.push({ at: `[${d.id}] close`, text: t("close.chip") });
    if (d.why) rows.push({ at: `[${d.id}] why`, text: d.why });
    ((d.type === "multi" ? d.items : d.options) || []).forEach((o, j) => {
      const at = `[${d.id}] ${d.type === "multi" ? "items" : "options"}[${j}]`;
      rows.push({ at: `${at}.label`, text: `[${j + 1}] ${o.label}${o.rec ? ` (${t("rec.badge")})` : ""}${o.if ? ` — ${o.if}` : ""}` });
      const pic = pictureWords(o.visual);
      if (pic != null) rows.push({ at: `${at}.visual`, text: `    [${j + 1}] picture${pic ? `: ${pic}` : ""}` });
    });
    if (d.recWhy) rows.push({ at: `[${d.id}] recWhy`, text: `${t("rec.why")}: ${d.recWhy}` });
    for (const [w, m] of Array.isArray(d.terms) ? d.terms : []) rows.push({ at: `[${d.id}] terms`, text: `${w} — ${m}` });
  });
  let n = 0;
  return rows.map((r) => (r.heading ? r : { ...r, n: ++n }));
}
// What a picture says in words, for the readout: the text it shows, or "" for a picture without words.
function pictureWords(v) {
  if (!v || typeof v !== "object") return null;
  if (v.type === "text") return String(v.text ?? "");
  if (v.type === "diff") return `${v.before ? `"${v.before}" → ` : ""}"${v.after ?? ""}"`;
  if (v.type === "color") return `${v.color}${v.text ? ` "${v.text}"` : ""}`;
  if (v.type === "html") return htmlText(v.html).join(" / ");
  return "";
}
export const readout = (q) => lines(q).map((r) => (r.heading ? `\n== ${r.heading}` : `${r.n}. ${r.text}`)).join("\n").trim();
export const readoutMap = (q) => lines(q).filter((r) => !r.heading).map((r) => `${r.n}\t${r.at}`).join("\n");
