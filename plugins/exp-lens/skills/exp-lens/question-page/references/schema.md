# Question file format

`samples/decisions.json` (English) and `samples/decisions.ko.json` (Korean) show every field. [craft.md](craft.md) says how to write each one.

```json
{
  "lang": "en",
  "title": "Sign-in screen",
  "about": "We are building the new sign-in screen. Three choices, then it gets built.",
  "terms": [["Passkey", "Signing in with your fingerprint or face instead of a password"]],
  "decisions": [ ... ]
}
```

| Field | Required | Meaning |
|---|---|---|
| `lang` | | Page language: `en`, `ko`, or any `locales/<code>.json`. A region such as `ko-KR` uses `ko` |
| `title` | | What this batch is for. Shown at the top of every screen and used as the record's title |
| `about` | | One or two sentences of shared background, shown under the title on every screen. Write the context the questions share here, once |
| `terms` | | `[["word", "meaning"]]` for words used on several questions. The page puts a **?** after the word |
| `decisions` | yes | The questions, in the order they are asked |

Answers in progress are kept in the browser together with a hash of the file; if the file changes at all they are dropped.

## A question

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | An English name, unique in the file. The answer comes back under it |
| `type` | yes | `pick` (one of 2–4) or `multi` (any number of 2–9) |
| `q` | yes | The question, ending with a question mark |
| `why` | | One line: the trade-off, or why it matters. Shown under the question |
| `door` | | `"two-way"` (default: easy to change later) or `"one-way"` (cannot be undone, or reaches other people) |
| `close` | | `true` when the options came out close in your analysis. The page says any of them is fine |
| `recWhy` | | One line: why the recommended option. Needs a `rec` option |
| `conf` | | How sure the recommendation is: `"high"`, `"mid"` or `"low"` |
| `more` | | Longer background, shown only under Details |
| `terms` | | Words for this question only (at most three), as above. Each must appear on the question |
| `ownAnswer` | | `false` when only the listed options make sense (approvals). Default: the person may type their own answer |

### pick

```json
{ "id": "button", "type": "pick", "q": "Where should the sign-in button go?",
  "why": "Reachable with one thumb, or seen first",
  "recWhy": "Most visits are on phones", "conf": "high",
  "options": [
    { "key": "bottom", "label": "At the bottom", "if": "If most people use a phone", "rec": true,
      "visual": { "type": "image", "src": "shots/bottom.png" },
      "then": "The button stays at the bottom of the screen.", "cost": "Less room for the welcome text" },
    { "key": "top", "label": "Right under the title", "if": "If most people use a computer",
      "visual": { "type": "image", "src": "shots/top.png" } }
  ] }
```

| Option field | Required | Meaning |
|---|---|---|
| `key` | yes | Text, unique in the question. The answer comes back as this |
| `label` | yes | Two to four words |
| `if` | yes | The value that makes this option right: "If …". All options' cues written the same way round |
| `rec` | | `true` on one option. On a two-way door it is selected when the question opens, and Enter accepts it |
| `visual` | | A picture, only when the difference is seen (below). Give it to every option or to none |
| `then` | one-way: yes | What will happen if this is chosen, in one or two sentences. Shown when a one-way door asks for the second press, under Details, and in the record |
| `cost` | | What choosing this gives up. Under Details |
| `risk` | | The most likely way it goes wrong. Under Details, and in the one-way check |

### multi

```json
{ "id": "scope", "type": "multi", "q": "What goes into this first version?",
  "items": [
    { "id": "google", "label": "Sign in with Google", "if": "Most of your users have Google accounts", "rec": true },
    { "id": "passkey", "label": "Passkey", "if": "You want no passwords at all" }
  ] }
```

Items take `id`, `label`, `if` (optional here), `rec` (selected when the question opens on a two-way door) and `then`. Keys 1–9 toggle them; Enter confirms the set. `min` and `max` (numbers) limit how many may be picked.

## Pictures

| `type` | Fields | For |
|---|---|---|
| `image` | `src` (a png, jpg, gif, webp or svg file inside the working folder or `/tmp`; a relative path starts at the working folder), `mark` (optional `[x%, y%, width%, height%]`: a box around the part to look at) | A screenshot or mock-up |
| `html` | `html`, `height` (px, optional) | A small drawing of your own. Drawn in a sealed frame with no scripts; the frame fits the drawing's height. On a phone two options sit side by side about 150 px wide, so draw with widths such as `min(200px, 100%)`, not fixed pixels |
| `text` | `text` | Copy or wording, shown as it would read |
| `diff` | `before`, `after` | A change to existing text: the old words struck out, the new ones under them |
| `color` | `color` (hex), `text` (optional sample words) | A colour, with the words drawn on it |

`--check` reports an image file the page cannot show.

## Answers on the page

| Key | Does |
|---|---|
| 1–4 (pick), 1–9 (multi) | Choose (pick: the page moves on by itself on a two-way door) / toggle |
| Enter | Accept the selected option (the recommendation on a two-way door), confirm a one-way pick, confirm a multi set |
| W | Type my own answer |
| D | Decide for me (two-way doors only) |
| R | Ask again: I need more information, or other options |
| Space | Details: `then`, `cost`, `risk`, `more` |
| ← → | Previous / next question |

The review screen lists every answer with its time; the person can add a note to any of them, change one, then submit.

## What comes back

```
- button: "bottom" (recommended) · 2.1 s
- scope: ["google"] (recommended) · 3.4 s
- copy: own answer — "Welcome back" · 7.9 s
- cta: sent back (options) — write other options and ask again. Why: shorter ones
- theme: left to Claude — go with the recommended "dark". Tell the user what you chose.

Slow (over 5 s): copy 7.9 s. See "Learn from the clock" in references/craft.md before the next page.
```

`(recommended)` means the answer matches the recommendation; `· note: …` follows when the person added a note. The record in `.hus-visual-decision/decisions/` keeps the same, with what each answer does (`then`) and whether it can be undone.
