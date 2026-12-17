---
name: visual-decision
description: Asks the user a question in a local web page instead of terminal text, written so each one is answered in under five seconds - two or three options, one cue per option, the recommendation ready on Enter, a picture where the difference is seen - and the page reports how long each answer took. Use when there is something for the user to choose (screen designs, copy, structure, approvals before hard-to-undo actions, scope), when the user says "ask me in the web UI", "open a decision page", "웹으로 물어봐", "결정 화면 띄워줘", or when the hook blocks AskUserQuestion and points here. Also when the user wants web questions off (or back on) in this project ("turn off web questions here", "이 프로젝트에서는 웹으로 묻지 마").
license: Apache-2.0
---

# Ask in a web page, answered in five seconds

You do the analysis; the person only recognises which option fits what they value. Every question is built so that reading it, choosing and moving on takes under five seconds. [references/craft.md](references/craft.md) is the knowledge this rests on (decision science and what experienced decision-makers do), with the reason for each rule. Read it once per session before the first page.

If no page can be opened on this computer (`claude -p`, a remote or SSH session), or the question only checks what the person meant, ask in plain text instead, built the same way: the question, two or three numbered options with their "if" cue, and your recommendation. If `node` is not found (or is older than 18), Node.js 18 or later is missing: say so, and offer to install it (`brew install node`, only when Homebrew is there; never `sudo`), to send the user the command (or https://nodejs.org), or to go on without the page.

## The rules, short

1. **Ask fewer.** Ask only what needs the person's values, authority or knowledge, or cannot be undone. Decide the rest yourself and say what you chose. Read `.hus-visual-decision/decisions/` first; do not ask again what is settled there.
2. **One decision, one trade-off.** `q` asks one thing; `why` names the trade-off in one line.
3. **Two or three real options**, four at most. No straw options; drop the ones worse on every count.
4. **One cue each.** Every option's `if` is the value that makes it right, all written the same way round.
5. **Recommend one** (`rec`, `conf`, `recWhy`). On a two-way door it is the default and Enter takes it.
6. **Mark the door.** Cannot be undone, or reaches other people (deploy, delete, send, publish, spend, push to a shared branch): `"door": "one-way"`, a `then` on every option, `"ownAnswer": false` for approvals. The page then asks for an active choice and a second press.
7. **Say when it is close.** `"close": true` when your analysis found the options near-equal.
8. **A picture only when the difference is seen**, the same kind for every option.
9. **Glance budget.** Short `q`, two-to-four-word labels, one-line cues; the rest goes under Details (`then`, `cost`, `risk`, `more`). Shared background goes once in `about`. `--check` holds the limits.
10. **Name it, do not point.** Every question is read alone by someone who has not seen this conversation. Write the thing's own name (the file, the folder with an example path, the screen, the option's label), never "this", "those two", "the folder above" or "what you said". No names you made up while working, no code names, one name per thing; a word that cannot be replaced goes in `terms`. No human-time estimates.

Write in the user's language and set `"lang"`.

## Steps

1. **Write the question file** in a temp folder, e.g. `/tmp/hus-visual-decision/<short-name>.json`, following [references/schema.md](references/schema.md).
2. **Check it** (exits at once; 0 = valid, 2 = lists what to fix, including words over the glance budget):

   ```bash
   node <this skill's folder>/scripts/serve.mjs <file> --check
   ```

3. **Five-second test.** You wrote the page knowing the project, so you cannot see what a stranger would stumble on. Print what the page shows at a glance, and nothing else:

   ```bash
   node <this skill's folder>/scripts/serve.mjs <file> --text
   ```

   Give only that output to a fresh agent that has not seen this conversation (Agent tool, a new agent; a small model is enough) with this prompt:

   > You are a person who has never seen this project and is not an engineer. Below is what a decision page shows at a glance, numbered. Read each question block (after each `== Q`) once, quickly, as if you had five seconds. For each block say: what is being decided, in your own words; how the options differ; which one you would pick and the line that made you pick it. Then, for every name of a thing (a file, a folder, a place, a setting, a group, a step), say what real thing it is; if you cannot tell, or had to guess, list it. Also list every phrase that made you stop: words that point instead of naming ("this", "those two", "the one above", "what you said"), words made up for this project, one thing called by two names, abbreviations, odd verbs, cues that do not separate the options, and lines that contradict each other. Give the line number, the phrase and a plain rewrite. If a block was clear at one reading, say "clear". Do not praise or summarize.

   Fix what it lists, run step 2 again, and open the page when every block is clear. `--text-map` says where each number sits in the file (for you, not the reader).
4. **Open it** in the background (the person may take a while):

   ```bash
   node <this skill's folder>/scripts/serve.mjs <file>
   ```

   Tell the user in one line that the page is open, with the address from the first stderr line (`Decision page: http://127.0.0.1:…`). Work on what does not depend on the answers; do not guess them.
5. **Read the result** when the script exits:

   | Exit | What to do |
   |---|---|
   | 0 | `Decisions are done. Record: …` and one line per question. Follow each answer and its note |
   | 3 | The person cancelled. Stop the work that depends on it and say so in one line |
   | 4, 5 | Timed out or page closed. Say so and offer to open the same file again; the browser keeps the choices made so far |
   | 2, 1 | Fix the file (2) or report the error (1) |

   Lines after exit 0:
   - `"…"` / `[…]`: the chosen key(s). `(recommended)` when it matches your recommendation.
   - `own answer — "…"`: the person typed what they want. Follow it.
   - `sent back (info)` / `sent back (options)`: find out more or write new options, then ask only that question again in a new file.
   - `left to Claude`: go with the answer the line names (or choose yourself if it says there is none), and tell the user what you chose.
   - `Slow (over 5 s): …`: before the next page, read "Learn from the clock" in craft.md and fix what the slow questions have in common. Do not mention the times to the user unless they ask.

## Off in one project

If the user wants questions in the terminal again in this project, run `claude plugin disable hack-user-skills-visual-decision --scope local` there (`enable` with the same options turns it back on). It writes only this project's `.claude/settings.local.json`; other projects stay on. Tell the user it applies from the next session. If the command says the name matches more than one installed plugin, run `claude plugin list` and use the full `name@marketplace` it shows.

## Do not

- Call AskUserQuestion from inside this skill.
- Treat `left to Claude`, a cancel, a time-out or a closed page as approval for a one-way door.
- Pad a question to look thorough. A long page is a slow page; the analysis belongs in your work, not on the screen.
