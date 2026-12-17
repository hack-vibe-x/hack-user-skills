// Run: node --test tests/visual-decision/*.test.mjs
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { pickLang } from "../../plugins/visual-decision/skills/visual-decision/scripts/i18n.mjs";
import { answersFor, cleanState, recommended } from "../../plugins/visual-decision/skills/visual-decision/scripts/answers.mjs";
import { check, unanswered } from "../../plugins/visual-decision/skills/visual-decision/scripts/validate.mjs";
import { readout, readoutMap, wording } from "../../plugins/visual-decision/skills/visual-decision/scripts/words.mjs";
import { buildRecord, writeRecord } from "../../plugins/visual-decision/skills/visual-decision/scripts/record.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const PLUGIN = join(here, "..", "..", "plugins", "visual-decision");
const SKILL = join(PLUGIN, "skills", "visual-decision");
const SERVE = join(SKILL, "scripts", "serve.mjs");
const ASK_HOOK = join(PLUGIN, "hooks", "ask-hook.mjs");
const tmp = () => mkdtempSync(join(tmpdir(), "hus-visual-decision-test-"));

const opt = (key, extra = {}) => ({ key, label: `Option ${key}`, if: `If ${key} matters most`, ...extra });
const Q = {
  id: "t",
  lang: "en",
  title: "Test",
  decisions: [
    { id: "a", type: "pick", q: "Which one?", recWhy: "It is simpler", conf: "high", options: [opt("x", { rec: true, then: "X happens." }), opt("y")] },
    { id: "b", type: "multi", q: "Which items?", items: [{ id: "i1", label: "One", rec: true }, { id: "i2", label: "Two" }] },
    { id: "c", type: "pick", q: "Ship it?", door: "one-way", ownAnswer: false, options: [opt("go", { then: "It goes out." }), opt("wait", { then: "It waits.", rec: true })] },
  ],
};
const FULL = { a: { choice: "x", ms: 2100 }, b: { choice: ["i2"], ms: 7400 }, c: { choice: "wait", ms: 3000 } };

test("both samples pass every check, words included", () => {
  for (const f of ["decisions.json", "decisions.ko.json"]) assert.deepEqual(check(JSON.parse(readFileSync(join(PLUGIN, "samples", f), "utf8")), { words: true }), [], f);
});

test("check: the shape of a five-second question", () => {
  assert.deepEqual(check(Q, { words: true }), []);
  const p = (d) => check({ decisions: [{ id: "s", type: "pick", q: "Which?", options: [opt("a"), opt("b")], ...d }] }).join("\n");
  assert.equal(p({}), "");
  assert.match(p({ options: [opt("a")] }), /takes 2–4/);
  assert.match(p({ options: [opt("a"), opt("b"), opt("c"), opt("d"), opt("e")] }), /two or three is best/);
  assert.match(p({ options: [opt("a"), { key: "b", label: "B" }] }), /needs if/);
  assert.match(p({ options: [opt("a"), opt("a")] }), /used twice/);
  assert.match(p({ options: [opt("a", { rec: true }), opt("b", { rec: true })] }), /only one option can be rec/);
  assert.match(p({ recWhy: "because" }), /need an option marked rec/);
  assert.match(p({ door: "one-way" }), /needs then/);
  assert.match(p({ door: "maybe" }), /door must be/);
  assert.match(p({ conf: "very" }), /conf must be/);
  assert.match(p({ options: [opt("a", { visual: { type: "text", text: "Hi" } }), opt("b")] }), /give one to every option or to none/);
  assert.match(p({ options: [opt("a", { visual: { type: "screen" } }), opt("b", { visual: { type: "text", text: "x" } })] }), /visual.type must be/);
  assert.match(p({ options: [opt("a", { visual: { type: "color", color: "blue" } }), opt("b", { visual: { type: "color", color: "#fff" } })] }), /hex colour/);
  assert.match(p({ options: [opt(1), opt("b")] }), /needs key \(text/);
  assert.match(check({ decisions: [{ id: "m", type: "multi", q: "?", min: 3, items: [{ id: "a", label: "A" }, { id: "b", label: "B" }] }] }).join(), /min must be/);
  assert.match(check({ decisions: [{ id: "s", type: "value", q: "?" }] }).join(), /type must be pick or multi/);
  assert.match(check({ decisions: [] }).join(), /empty/);
});

test("check: images the page cannot show, marks, and lang codes", () => {
  const cwd = tmp();
  writeFileSync(join(cwd, "shot.png"), "png");
  writeFileSync(join(cwd, "shot.bmp"), "bmp");
  const img = (src, mark) => ({ decisions: [{ id: "s", type: "pick", q: "?", options: [opt("a", { visual: { type: "image", src, mark } }), opt("b", { visual: { type: "image", src } })] }] });
  assert.deepEqual(check(img("shot.png"), { cwd }), []);
  assert.deepEqual(check(img("shot.png", [10, 10, 30, 20]), { cwd }), []);
  assert.match(check(img("shot.png", [10, 10, 130]), { cwd }).join(), /mark must be/);
  assert.match(check(img("shot.bmp"), { cwd }).join(), /cannot be shown/);
  assert.match(check(img("missing.png"), { cwd }).join(), /cannot be shown/);
  assert.equal(pickLang("ko-KR"), "ko");
  assert.equal(pickLang("../x", "ko"), "ko");
  assert.match(check({ ...Q, lang: "xx" }).join(), /lang "xx" has no locales file/);
});

test("words: the glance budget holds each field and the whole screen", () => {
  const w = (d, lang = "en") => wording({ lang, decisions: [{ id: "s", type: "pick", q: "Which?", options: [opt("a"), opt("b")], ...d }] }).join("\n");
  assert.equal(w({}), "");
  assert.match(w({ q: "x".repeat(91) + "?" }), /over the limit of 90 for q/);
  const hangul = "\uAC00";
  assert.match(w({ q: hangul.repeat(41) + "?" }, "ko"), /over the limit of 40 for q/);
  assert.equal(w({ q: hangul.repeat(39) + "?" }, "ko"), "");
  assert.match(w({ options: [opt("a", { label: "A label that is far too long to read" }), opt("b")] }), /for label/);
  assert.match(w({ options: [opt("a", { then: "t".repeat(200) }), opt("b")] }), /for then/);
  const long = (k) => opt(k, { label: "L".repeat(30), if: "I".repeat(68) });
  assert.match(w({ why: "w".repeat(100), options: [long("a"), long("b"), long("c")] }), /glance budget is 320/);
  assert.match(w({ options: [opt("a", { if: "Same" }), opt("b", { if: "same" })] }), /same "if" cue/);
});

test("words: code names and abbreviations need terms; terms are few, used and explained", () => {
  const w = (d, top) => wording({ lang: "en", ...(top ? { terms: top } : {}), decisions: [{ id: "s", type: "pick", q: "Which?", options: [opt("a"), opt("b")], ...d }] }).join("\n");
  assert.match(w({ q: "Use the API?" }), /"API" \(q\)/);
  assert.equal(w({ q: "Use the API?", terms: [["API", "A way for two programs to talk"]] }), "");
  assert.equal(w({ q: "Use the API?" }, [["API", "A way for two programs to talk"]]), "");
  assert.match(w({ options: [opt("a", { visual: { type: "html", html: "<b>session_relay</b>" } }), opt("b", { visual: { type: "html", html: "<b>x</b>" } })] }), /session_relay/);
  assert.equal(w({ q: "Open it on an iPhone?" }), "");
  assert.match(w({ terms: [["Foo", "Foo"]] }), /must explain it/);
  assert.match(w({ terms: [["Gizmo", "A small handy device"]] }), /not used on this question/);
  const four = ["AA", "BB", "CC", "DD"].map((x) => [x, "A meaning in plain words"]);
  assert.match(w({ q: "AA BB CC DD?", terms: four }), /4 terms/);
});

test("words: pointing instead of naming is refused, in the page's language; where the reader is, and positions on a screen, are fine", () => {
  const w = (lang, d) => wording({ lang, decisions: [{ id: "s", type: "pick", q: "Which?", options: [opt("a"), opt("b")], ...d }] }).join("\n");
  assert.match(w("en", { q: "Where do these two go?" }), /"these two" \(q\) points at something/);
  assert.match(w("en", { options: [opt("a", { if: "If the upper folder matters" }), opt("b")] }), /"upper folder"/);
  assert.match(w("en", { options: [opt("a", { then: "Split it as mentioned." }), opt("b")] }), /"as mentioned" \(options\[0\]\.then\)/);
  assert.equal(w("en", { q: "Keep it on this computer only?", options: [opt("a", { then: "That file stays." }), opt("b")] }), "");
  assert.match(w("ko", { q: "\uC704\uCABD \uD3F4\uB354\uC758 \uC548\uB0B4 \uBB38\uC11C\uB3C4 \uC77D\uC744\uAE4C\uC694?" }), /points at something/);
  assert.match(w("ko", { q: "\uC774 \uB458\uC740 \uC5B4\uB514\uC5D0 \uB458\uAE4C\uC694?" }), /points at something/);
  assert.match(w("ko", { more: "\uB9D0\uC500\uD558\uC2E0 \uBC29\uC2DD\uC73C\uB85C \uB098\uB220\uC694." }), /points at something/);
  assert.equal(w("ko", { q: "\uC774 \uD504\uB85C\uC81D\uD2B8\uC5D0\uC11C \uD654\uBA74 \uC704\uCABD\uC5D0 \uB458\uAE4C\uC694?" }), "");
});

test("words: the readout is what the page shows at a glance, numbered, in the page's language", () => {
  const K = JSON.parse(readFileSync(join(SKILL, "locales", "ko.json"), "utf8"));
  const q = { lang: "ko", title: "Title", decisions: [{ id: "s", type: "pick", q: "What now?", door: "one-way", close: true, why: "Because", recWhy: "Simpler", more: "HIDDEN background", options: [opt("a", { label: "Fast", rec: true, if: "If speed", then: "HIDDEN result" }), opt("b", { label: "Safe", if: "If safety", then: "HIDDEN result" })] }] };
  const r = readout(q);
  assert.match(r, /^1\. Title/);
  assert.match(r, /== Q1: What now\?/);
  assert.ok(r.includes(K["door.oneWay"]) && r.includes(K["close.chip"]), r);
  assert.ok(r.includes(`[1] Fast (${K["rec.badge"]}) \u2014 If speed`), r);
  assert.ok(r.includes(`${K["rec.why"]}: Simpler`), r);
  assert.ok(!r.includes("HIDDEN"), "Details are not part of the glance");
  assert.ok(!/options|recWhy/.test(r), "no field names");
  assert.match(readoutMap(q), /^1\ttitle/m);
  assert.match(readoutMap(q), /\[s\] options\[0\]\.label/);
});

test("answers: only known keys, one-way doors cannot be left to Claude, multi limits hold", () => {
  const S = cleanState(Q, {
    a: { choice: "nope", own: "  my own  ", ms: 1234.6, note: " n " },
    b: { choice: ["i2", "zz"], sel: ["i1"] },
    c: { defer: "delegate" },
    zz: { choice: "x" },
  });
  assert.deepEqual(S, { a: { own: "my own", note: "n", ms: 1235 }, b: { choice: ["i2"] } });
  assert.deepEqual(cleanState(Q, { c: { own: "do it" } }), {}, "ownAnswer false refuses typed answers");
  assert.deepEqual(cleanState(Q, { c: { defer: "info", why: "who sees it?" } }), { c: { defer: "info", why: "who sees it?" } });
  const lim = { decisions: [{ id: "m", type: "multi", q: "?", min: 1, max: 1, items: [{ id: "a", label: "A" }, { id: "b", label: "B" }] }] };
  assert.deepEqual(cleanState(lim, { m: { choice: [] } }), {});
  assert.deepEqual(cleanState(lim, { m: { choice: ["a", "b"] } }), {});
  assert.deepEqual(cleanState(lim, { m: { choice: ["b"] } }), { m: { choice: ["b"] } });
  assert.deepEqual(unanswered(Q, { a: { choice: "x" } }), ["b", "c"]);
  assert.deepEqual(recommended(Q.decisions[1]), ["i1"]);
  assert.equal(answersFor(Q, FULL).b.ms, 7400);
});

test("record: the answer, what it does, the recommendation when it differs, the door, the note and the time", () => {
  const md = buildRecord(Q, { ...FULL, a: { choice: "x", ms: 2100, note: "keep it" }, b: { defer: "delegate" } }, new Date(2026, 0, 2));
  assert.match(md, /^# Test · 2026-01-02/);
  assert.ok(md.includes("- **Answer:** Option x (recommended)"), md);
  assert.ok(md.includes("- **What it does:** X happens."), md);
  assert.ok(md.includes("- **Note:** keep it"), md);
  assert.ok(md.includes("- **Time:** 2.1 s"), md);
  assert.ok(md.includes("- Claude went with the recommended One."), md);
  assert.ok(md.includes("- **Undo:** Cannot be undone"), md);
  const other = buildRecord(Q, { ...FULL, a: { choice: "y" } });
  assert.ok(other.includes("- **Claude recommended:** Option x · sure"), other);
  const cwd = tmp();
  const p1 = writeRecord(cwd, "batch", Q, FULL);
  const p2 = writeRecord(cwd, "batch", Q, FULL);
  assert.notEqual(p1, p2);
});

const runHook = (file, input) =>
  new Promise((res) => {
    const c = spawn(process.execPath, [join(PLUGIN, "hooks", file)], { env: { ...process.env, CLAUDE_PROJECT_DIR: "" } });
    let s = "";
    c.stdout.on("data", (b) => (s += b));
    c.on("exit", (code) => res({ code, out: s }));
    c.stdin.end(JSON.stringify(input));
  });

test("session hook: points to .hus-visual-decision/decisions only when records exist", async () => {
  const top = tmp();
  mkdirSync(join(top, ".git"));
  mkdirSync(join(top, "web"));
  let r = await runHook("session-hook.mjs", { cwd: join(top, "web") });
  assert.equal(r.code, 0);
  assert.equal(r.out, "", "no records: nothing is said");
  mkdirSync(join(top, ".hus-visual-decision", "decisions"), { recursive: true });
  for (let i = 1; i <= 7; i++) writeFileSync(join(top, ".hus-visual-decision", "decisions", `2026-01-0${i}-b${i}.md`), "# x");
  writeFileSync(join(top, ".hus-visual-decision", "decisions", "README.md"), "not a record");
  r = await runHook("session-hook.mjs", { cwd: join(top, "web") });
  const h = JSON.parse(r.out).hookSpecificOutput;
  assert.equal(h.hookEventName, "SessionStart");
  assert.match(h.additionalContext, /\.hus-visual-decision\/decisions\/ \(2026-01-07-b7\.md, 2026-01-06-b6\.md, 2026-01-05-b5\.md, 2026-01-04-b4\.md, 2026-01-03-b3\.md, and 2 older\)/);
});

test("ask hook: every AskUserQuestion goes to the web page", async () => {
  const out = await new Promise((res) => {
    const c = spawn(process.execPath, [ASK_HOOK]);
    let s = "";
    c.stdout.on("data", (b) => (s += b));
    c.on("exit", () => res(s));
    c.stdin.end(JSON.stringify({ cwd: tmp(), tool_name: "AskUserQuestion", tool_input: { questions: [] } }));
  });
  const h = JSON.parse(out).hookSpecificOutput;
  assert.equal(h.permissionDecision, "deny");
  assert.match(h.permissionDecisionReason, /hack-user-skills-visual-decision:visual-decision/);
});

// Starts the server on a free port and resolves with its port once it is listening.
function serve(cwd, qfile, extra = []) {
  const child = spawn(process.execPath, [SERVE, qfile, "--no-open", "--port", String(20000 + Math.floor(Math.random() * 20000)), ...extra], { cwd });
  let out = "";
  child.stdout.on("data", (b) => (out += b));
  const ready = new Promise((res, rej) => {
    let err = "";
    child.stderr.on("data", (b) => {
      err += b;
      const m = err.match(/127\.0\.0\.1:(\d+)\//);
      if (m) res(Number(m[1]));
    });
    child.on("exit", (code) => rej(new Error(`exited ${code}: ${err}`)));
  });
  return { child, ready, out: () => out };
}
const exited = (child) => new Promise((r) => (child.exitCode != null ? r(child.exitCode) : child.once("exit", (code) => r(code))));

test("server: a taken port moves on, and only the address in use is printed", async () => {
  const { createServer } = await import("node:net");
  const blocker = createServer();
  await new Promise((r) => blocker.listen(0, "127.0.0.1", r));
  const taken = blocker.address().port;
  const qfile = join(tmp(), "q.json");
  writeFileSync(qfile, JSON.stringify(Q));
  const child = spawn(process.execPath, [SERVE, qfile, "--no-open", "--port", String(taken)], { cwd: tmp() });
  let err = "";
  child.stderr.on("data", (b) => (err += b));
  try {
    await new Promise((r) => setTimeout(r, 800));
    const lines = err.split("\n").filter((l) => l.includes("Decision page:"));
    assert.equal(lines.length, 1, err);
    const port = Number(lines[0].match(/127\.0\.0\.1:(\d+)\//)[1]);
    assert.notEqual(port, taken);
    assert.equal((await fetch(`http://127.0.0.1:${port}/api/questions`)).status, 200);
  } finally {
    child.kill();
    blocker.close();
  }
});

test("server: Cancel on the page ends the wait with exit 3", async () => {
  const cwd = tmp();
  const qfile = join(tmp(), "q.json");
  writeFileSync(qfile, JSON.stringify(Q));
  const s = serve(cwd, qfile);
  try {
    const port = await s.ready;
    assert.equal((await fetch(`http://127.0.0.1:${port}/api/cancel`, { method: "POST", headers: { origin: "http://evil.example" } })).status, 403);
    assert.equal((await fetch(`http://127.0.0.1:${port}/api/cancel`, { method: "POST" })).status, 200);
    assert.equal(await exited(s.child), 3);
    assert.match(s.out(), /^Decisions cancelled\./);
    assert.ok(s.out().includes(`Question file: ${qfile}`), s.out());
  } finally {
    s.child.kill();
  }
});

test("server: --timeout ends the wait with exit 4", async () => {
  const cwd = tmp();
  const qfile = join(cwd, "q.json");
  writeFileSync(qfile, JSON.stringify(Q));
  const s = serve(cwd, qfile, ["--timeout", "0.01"]);
  try {
    await s.ready;
    assert.equal(await exited(s.child), 4);
    assert.match(s.out(), /^Decisions timed out\./);
  } finally {
    s.child.kill();
  }
});

test("server: a closed page ends the wait with exit 5, but a quick reload does not", async () => {
  const cwd = tmp();
  const qfile = join(cwd, "q.json");
  writeFileSync(qfile, JSON.stringify(Q));
  const s = serve(cwd, qfile, ["--grace", "0.4"]);
  const open = async (port) => {
    const ac = new AbortController();
    const r = await fetch(`http://127.0.0.1:${port}/api/live`, { signal: ac.signal });
    assert.equal(r.headers.get("content-type"), "text/event-stream");
    r.body.getReader().read().catch(() => {});
    return ac;
  };
  try {
    const port = await s.ready;
    // Before any page connects, nothing ends the wait.
    await new Promise((r) => setTimeout(r, 600));
    assert.equal(s.child.exitCode, null);
    (await open(port)).abort();
    const again = await open(port);
    await new Promise((r) => setTimeout(r, 700));
    assert.equal(s.child.exitCode, null, "a reload inside the grace period keeps the server");
    again.abort();
    assert.equal(await exited(s.child), 5);
    assert.match(s.out(), /^Decisions not submitted\. The page was closed/);
  } finally {
    s.child.kill();
  }
});

test("--check validates without opening a page; bad JSON gets a readable error", async () => {
  const cwd = tmp();
  const run = (args) =>
    new Promise((res) => {
      const c = spawn(process.execPath, [SERVE, ...args], { cwd });
      let err = "";
      c.stderr.on("data", (b) => (err += b));
      c.on("exit", (code) => res({ code, err }));
    });
  writeFileSync(join(cwd, "ok.json"), JSON.stringify(Q));
  writeFileSync(join(cwd, "bad.json"), "{ nope");
  assert.equal((await run(["ok.json", "--check"])).code, 0);
  const bad = await run(["bad.json", "--check"]);
  assert.equal(bad.code, 2);
  assert.match(bad.err, /not valid JSON/);
});

test("server: one line per answer with its time, recommended marked, slow ones listed, one record", async () => {
  const cwd = tmp();
  const qfile = join(cwd, "q.json");
  writeFileSync(qfile, JSON.stringify(Q));
  const s = serve(cwd, qfile);
  try {
    const port = await s.ready;
    const url = `http://127.0.0.1:${port}/api/submit`;
    const post = (body, headers = {}) => fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
    const q = await (await fetch(`http://127.0.0.1:${port}/api/questions`)).json();
    assert.match(q.hash, /^[0-9a-f]{16}$/);
    assert.equal(q.strings["rec.badge"], "recommended");
    assert.equal((await post({ state: FULL }, { origin: "null" })).status, 403);
    assert.equal((await post({ state: FULL, hash: "0000000000000000" })).status, 409);
    const open = await post({ state: { a: { choice: "x" } } });
    assert.equal(open.status, 400);
    assert.match(await open.text(), /unanswered: b, c/);
    assert.equal((await post({ state: FULL, hash: q.hash })).status, 200);
    assert.equal((await post({ state: FULL })).status, 409);
    assert.equal(await exited(s.child), 0);
    const out = s.out();
    assert.match(out, /- a: "x" \(recommended\) · 2\.1 s/);
    assert.match(out, /- b: \["i2"\] · 7\.4 s/);
    assert.match(out, /- c: "wait" \(recommended\) · 3\.0 s/);
    assert.match(out, /Slow \(over 5 s\): b 7\.4 s\. See "Learn from the clock"/);
    assert.equal(readdirSync(join(cwd, ".hus-visual-decision", "decisions")).length, 1);
  } finally {
    s.child.kill();
  }
});

test("server: left to Claude names the recommendation, sent back keeps why, an own answer is quoted", async () => {
  const cwd = tmp();
  const qfile = join(cwd, "q.json");
  writeFileSync(qfile, JSON.stringify(Q));
  const s = serve(cwd, qfile);
  try {
    const port = await s.ready;
    const state = { a: { own: "Something else", note: "be quick" }, b: { defer: "delegate" }, c: { defer: "options", why: "shorter ones" } };
    assert.equal((await fetch(`http://127.0.0.1:${port}/api/submit`, { method: "POST", body: JSON.stringify({ state }) })).status, 200);
    await exited(s.child);
    const out = s.out();
    assert.match(out, /- a: own answer — "Something else" · note: be quick/);
    assert.match(out, /- b: left to Claude — go with the recommended \["i1"\]\. Tell the user what you chose\./);
    assert.match(out, /- c: sent back \(options\) — write other options and ask again\. Why: shorter ones/);
    assert.match(out, /1 question\(s\) need to be asked again/);
  } finally {
    s.child.kill();
  }
});

test("--text prints the glance and exits; --check refuses code-like words", async () => {
  const cwd = tmp();
  const bad = join(cwd, "bad.json");
  writeFileSync(bad, JSON.stringify({ lang: "en", decisions: [{ id: "s", type: "pick", q: "Use the API?", options: [opt("a"), opt("b")] }] }));
  const text = spawn(process.execPath, [SERVE, bad, "--text"], { cwd });
  let out = "";
  text.stdout.on("data", (b) => (out += b));
  assert.equal(await exited(text), 0);
  assert.match(out, /== Q1: Use the API\?/);
  const chk = spawn(process.execPath, [SERVE, bad, "--check"], { cwd });
  let err = "";
  chk.stderr.on("data", (b) => (err += b));
  assert.equal(await exited(chk), 2);
  assert.match(err, /"API" \(q\)/);
});

test("locales: every language has the same strings", () => {
  const dir = join(SKILL, "locales");
  const en = Object.keys(JSON.parse(readFileSync(join(dir, "en.json"), "utf8"))).sort();
  for (const f of readdirSync(dir)) assert.deepEqual(Object.keys(JSON.parse(readFileSync(join(dir, f), "utf8"))).sort(), en, f);
});

test("hooks.json: every hook runs node on one literal ${CLAUDE_PLUGIN_ROOT}/hooks file, the form the directory's validator can follow", () => {
  const hooks = JSON.parse(readFileSync(join(PLUGIN, "hooks", "hooks.json"), "utf8")).hooks;
  const all = Object.values(hooks).flat().flatMap((e) => e.hooks);
  assert.equal(all.length, 2);
  for (const h of all) {
    assert.deepEqual([h.type, h.command, h.args.length], ["command", "node", 1]);
    assert.match(h.args[0], /^\$\{CLAUDE_PLUGIN_ROOT\}\/hooks\/[\w.-]+\.mjs$/);
    assert.ok(readdirSync(join(PLUGIN, "hooks")).includes(h.args[0].split("/").pop()), h.args[0]);
  }
});
