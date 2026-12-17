// Checks a question file before the page opens, so a missing value is reported with where to fix it
// instead of a blank page or a crash after the person has answered. The words are checked by words.mjs.
import { existsSync, realpathSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { languages, pickLang } from "./i18n.mjs";
import { cleanState, isDone } from "./answers.mjs";
import { wording } from "./words.mjs";

// Image files the page can show: a known image type, inside the working directory or a temp directory.
// A relative path starts at the working directory.
export const IMAGE_TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml" };
export function imageFile(cwd, path) {
  if (typeof path !== "string" || !path) return null;
  const abs = resolve(cwd, path);
  if (!existsSync(abs) || !IMAGE_TYPES[extname(abs).toLowerCase()]) return null;
  const real = realpathSync(abs);
  const roots = [cwd, "/private/tmp", "/tmp"].filter(existsSync).map((r) => realpathSync(r));
  return roots.some((r) => real === r || real.startsWith(r + sep)) ? real : null;
}

const VISUALS = ["image", "html", "text", "diff", "color"];
const text = (v) => typeof v === "string" && v.trim() !== "";
const dupes = (list) => list.filter((x, i) => x != null && list.indexOf(x) !== i);
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

function checkVisual(v, at, p, cwd) {
  if (v == null) return;
  if (!isObj(v)) return p.push(`${at}.visual must be an object`);
  if (!VISUALS.includes(v.type)) return p.push(`${at}.visual.type must be one of ${VISUALS.join(", ")}`);
  if (v.type === "image") {
    if (!text(v.src)) p.push(`${at}.visual needs src (an image file)`);
    else if (cwd && !imageFile(cwd, v.src)) p.push(`${at}.visual.src "${v.src}" cannot be shown: it must be a png, jpg, gif, webp or svg file inside the working folder or /tmp`);
    if (v.mark != null && !(Array.isArray(v.mark) && v.mark.length === 4 && v.mark.every((n) => Number.isFinite(n) && n >= 0 && n <= 100)))
      p.push(`${at}.visual.mark must be [x%, y%, width%, height%], each 0–100`);
  }
  if (v.type === "html") {
    if (!text(v.html)) p.push(`${at}.visual needs html`);
    if (v.height != null && !(Number.isFinite(v.height) && v.height > 0)) p.push(`${at}.visual.height must be a number of pixels above 0`);
  }
  if (v.type === "text" && !text(v.text)) p.push(`${at}.visual needs text`);
  if (v.type === "diff" && !(typeof v.before === "string" && typeof v.after === "string")) p.push(`${at}.visual needs before and after (text)`);
  if (v.type === "color" && !/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(String(v.color ?? ""))) p.push(`${at}.visual.color must be a hex colour such as #3b4bd8`);
}

// Problems as lines for the writer to fix. Empty means the page can show it.
// { cwd } also checks that image files can be shown; { words: true } adds the checks on the words.
export function check(q, { cwd, words = false } = {}) {
  const p = [];
  if (!isObj(q)) return ["the question file must be a JSON object"];
  if (q.lang != null && pickLang(q.lang) === "en" && !String(q.lang).toLowerCase().startsWith("en"))
    p.push(`lang "${q.lang}" has no locales file (there are: ${languages().join(", ")})`);
  if (!Array.isArray(q.decisions) || !q.decisions.length) return [...p, "decisions must be a list, and it is empty or missing"];
  for (const id of dupes(q.decisions.map((d) => d?.id))) p.push(`question id "${id}" is used twice; ids must be unique`);
  q.decisions.forEach((d, n) => {
    if (!isObj(d)) return p.push(`question ${n + 1} must be an object`);
    const at = `[${d.id ?? `question ${n + 1}`}]`;
    if (!text(d.id)) p.push(`${at} needs an id (text)`);
    if (!text(d.q)) p.push(`${at} needs q, the question`);
    if (!["pick", "multi"].includes(d.type)) return p.push(`${at} type must be pick or multi`);
    if (d.door != null && !["one-way", "two-way"].includes(d.door)) p.push(`${at} door must be "one-way" or "two-way"`);
    if (d.close != null && typeof d.close !== "boolean") p.push(`${at} close must be true or false`);
    if (d.ownAnswer != null && typeof d.ownAnswer !== "boolean") p.push(`${at} ownAnswer must be true or false`);
    if (d.conf != null && !["high", "mid", "low"].includes(d.conf)) p.push(`${at} conf must be high, mid or low`);
    const list = d.type === "pick" ? d.options : d.items;
    const name = d.type === "pick" ? "options" : "items";
    const keyName = d.type === "pick" ? "key" : "id";
    if (!Array.isArray(list)) return p.push(`${at} needs ${name} (a list)`);
    const [lo, hi] = d.type === "pick" ? [2, 4] : [2, 9];
    if (list.length < lo || list.length > hi)
      p.push(`${at} has ${list.length} ${name}; ${d.type} takes ${lo}–${hi}${d.type === "pick" ? " (two or three is best: drop options worse on every count)" : ""}`);
    for (const k of dupes(list.map((o) => o?.[keyName]))) p.push(`${at} ${keyName} "${k}" is used twice; it must be unique`);
    const recs = list.filter((o) => o?.rec);
    if (d.type === "pick" && recs.length > 1) p.push(`${at} only one option can be rec`);
    if ((d.recWhy || d.conf) && !recs.length) p.push(`${at} recWhy and conf need an option marked rec`);
    const pics = list.filter((o) => o?.visual != null).length;
    if (pics && pics < list.length) p.push(`${at} ${pics} of ${list.length} ${name} have a visual: give one to every option or to none, so they compare like with like`);
    list.forEach((o, i) => {
      const oat = `${at} ${name}[${i}]`;
      if (!isObj(o)) return p.push(`${oat} must be an object`);
      if (!text(o[keyName])) p.push(`${oat} needs ${keyName} (text, such as "a")`);
      if (!text(o.label)) p.push(`${oat} needs label`);
      if (d.type === "pick" && !text(o.if)) p.push(`${oat} needs if: the value that makes this option the right one ("If …")`);
      if (d.door === "one-way" && d.type === "pick" && !text(o.then)) p.push(`${oat} needs then: on a one-way door the person sees what will happen before the second press`);
      if (o.rec != null && typeof o.rec !== "boolean") p.push(`${oat} rec must be true or false`);
      checkVisual(o.visual, oat, p, cwd);
    });
    if (d.type === "multi") {
      for (const f of ["min", "max"]) if (d[f] != null && !(Number.isInteger(d[f]) && d[f] >= 0 && d[f] <= list.length)) p.push(`${at} ${f} must be a whole number from 0 to ${list.length}`);
      if (d.min != null && d.max != null && d.min > d.max) p.push(`${at} min is more than max`);
    }
  });
  if (words) p.push(...wording(q));
  return p;
}

// Questions not yet answered, by id. A submit with any of these is refused.
export function unanswered(q, state) {
  const S = cleanState(q, state);
  return q.decisions.filter((d) => !isDone(d, S[d.id])).map((d) => d.id);
}
