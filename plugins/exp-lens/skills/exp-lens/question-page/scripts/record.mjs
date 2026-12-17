// Writes a submitted batch as one Markdown file, <project>/.hus-visual-decision/decisions/<date>-<name>.md, so it can be looked up later.
// <project> is the git root above the working directory, or the working directory when there is none.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { makeT } from "./i18n.mjs";
import { cleanState, isOneWay, labelOf, listOf, recommended, sameAsRec } from "./answers.mjs";

export function projectDir(cwd) {
  for (let dir = resolve(cwd); ; dir = dirname(dir)) {
    if (existsSync(join(dir, ".git"))) return dir;
    if (dirname(dir) === dir) return resolve(cwd);
  }
}

const day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// Plain text: keep angle brackets visible in Markdown.
const esc = (s) => String(s ?? "").replace(/[<>]/g, "\\$&");

// The lines for one question: what was chosen and what was not, or why it was sent back.
function lines(d, a = {}, t) {
  const B = (k) => `- **${t(k)}:**`;
  const L = [];
  const rec = recommended(d);
  if (a.defer) {
    L.push(`${B("rec.answer")} ${t(`reason.${a.defer}.title`)}`);
    if (a.defer === "delegate") L.push(`- ${rec == null ? t("record.noRec") : t("record.delegated", { x: esc(labelOf(d, rec)) })}`);
    if (a.why) L.push(`${B("record.reason")} ${esc(a.why)}`);
  } else if (a.own) {
    L.push(`${B("rec.answer")} ${esc(t("answer.own", { x: a.own }))}`);
  } else {
    const chosen = Array.isArray(a.choice) ? a.choice : [a.choice];
    const mark = sameAsRec(d, a.choice) ? ` (${t("rec.badge")})` : "";
    L.push(`${B("rec.answer")} ${esc(chosen.length ? labelOf(d, chosen) : t("answer.none"))}${mark}`);
    const key = (x) => (d.type === "multi" ? x.id : x.key);
    const rest = listOf(d).filter((x) => !chosen.includes(key(x)));
    if (rest.length) L.push(`${B("record.rejected")} ${rest.map((x) => esc(x.label)).join(", ")}`);
    const then = listOf(d).filter((x) => chosen.includes(key(x)) && x.then).map((x) => esc(x.then));
    if (then.length) L.push(`${B("record.then")} ${then.join(" ")}`);
    if (rec != null && !mark) L.push(`${B("record.ai")} ${esc(labelOf(d, rec))}${d.conf ? ` · ${t(`conf.${d.conf}`)}` : ""}`);
  }
  if (isOneWay(d)) L.push(`${B("record.door")} ${t("record.oneWay")}`);
  if (a.note) L.push(`${B("record.note")} ${esc(a.note)}`);
  if (a.ms != null) L.push(`${B("record.time")} ${t("time.s", { s: (Math.round(a.ms / 100) / 10).toFixed(1) })}`);
  return L;
}

export function buildRecord(q, state, at = new Date()) {
  const S = cleanState(q, state);
  const t = makeT(q.lang || "en");
  const L = [`# ${esc(q.title || t("record.title"))} · ${day(at)}`, ""];
  if (q.about) L.push(esc(q.about), "");
  q.decisions.forEach((d, i) => L.push(`## ${i + 1}. ${esc(d.q)}`, "", ...lines(d, S[d.id], t), ""));
  return L.join("\n");
}

// Writes the record and returns its path. A record with the same date and name gets a number, not overwritten.
export function writeRecord(cwd, name, q, state, at = new Date()) {
  const dir = join(projectDir(cwd), ".hus-visual-decision", "decisions");
  mkdirSync(dir, { recursive: true });
  const slug = String(name).replace(/[^\p{L}\p{N}_.-]+/gu, "-").replace(/^[-.]+|-+$/g, "") || "decisions";
  const base = join(dir, `${day(at)}-${slug}`);
  let path = `${base}.md`;
  for (let n = 2; existsSync(path); n++) path = `${base}-${n}.md`;
  writeFileSync(path, buildRecord(q, state, at));
  return path;
}
