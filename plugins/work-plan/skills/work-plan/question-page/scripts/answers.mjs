// Turns what the page sends into answers: keeps only answers that match the questions, and says which questions are settled.
export const REASON_KEYS = ["info", "options", "delegate"];
// A question answered in more time than this is reported as slow (see "Learn from the clock" in references/craft.md).
export const SLOW_MS = 5000;

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
const str = (v) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
export const isOneWay = (d) => d?.door === "one-way";
export const listOf = (d) => (d.type === "multi" ? d.items : d.options) || [];
const keyOf = (d, x) => (d.type === "multi" ? x.id : x.key);

// Keeps only answers that match the questions: known option keys and item ids.
// A stale or hand-made state (for example a key from an earlier version of the question file) is dropped, not trusted.
export function cleanState(q, S) {
  const out = {};
  if (!isObj(S)) return out;
  for (const d of q.decisions || []) {
    const a = S[d.id];
    if (!isObj(a)) continue;
    const c = {};
    // A one-way door cannot be left to Claude; that answer is dropped.
    if (REASON_KEYS.includes(a.defer) && !(a.defer === "delegate" && isOneWay(d))) {
      c.defer = a.defer;
      if (str(a.why)) c.why = str(a.why);
    } else if (d.type === "pick") {
      if ((d.options || []).some((o) => o.key === a.choice)) c.choice = a.choice;
      else if (d.ownAnswer !== false && str(a.own)) c.own = str(a.own);
    } else if (d.type === "multi" && Array.isArray(a.choice)) {
      const ids = (d.items || []).map((i) => i.id).filter((id) => a.choice.includes(id));
      if (inRange(d, ids.length)) c.choice = ids;
    }
    if (!Object.keys(c).length) continue;
    if (str(a.note)) c.note = str(a.note).slice(0, 2000);
    if (Number.isFinite(a.ms) && a.ms >= 0) c.ms = Math.min(Math.round(a.ms), 24 * 3600 * 1000);
    out[d.id] = c;
  }
  return out;
}
const inRange = (d, n) => (d.min == null || n >= d.min) && (d.max == null || n <= d.max);

export const isDone = (d, a) => !!a && (a.defer != null || a.own != null || a.choice != null);

// The recommended answer in the shape the answer takes, or null.
export function recommended(d) {
  const recs = listOf(d).filter((x) => x.rec);
  if (!recs.length) return null;
  return d.type === "multi" ? recs.map((x) => x.id) : recs[0].key;
}
export const sameAsRec = (d, choice) => {
  const r = recommended(d);
  return r != null && choice != null && JSON.stringify(r) === JSON.stringify(choice);
};

// The words of an answer value: the labels of the chosen keys.
export function labelOf(d, v) {
  const L = listOf(d);
  const one = (k) => L.find((x) => keyOf(d, x) === k)?.label ?? k;
  return Array.isArray(v) ? v.map(one).join(", ") : one(v);
}

// Per question id, what Claude needs: the choice, or why it was sent back, the note and the time.
export function answersFor(q, state) {
  const S = cleanState(q, state);
  const out = {};
  for (const d of q.decisions) {
    const a = S[d.id] || {};
    out[d.id] = { ...a, choice: a.choice ?? null };
  }
  return out;
}

export const seconds = (ms) => `${(Math.round(ms / 100) / 10).toFixed(1)} s`;
