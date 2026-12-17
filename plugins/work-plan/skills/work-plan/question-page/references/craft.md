# How to write a question that is answered in under five seconds

The page is built on one idea: **Claude does the analysis, the person only recognises.** Weighing options, tracing effects, checking facts and estimating risk is slow, deliberate work (Kahneman's System 2). Claude does all of it before the page opens. What reaches the person is the last step only: "which of these values do I hold?", a fast, intuitive match (System 1). An expert decides in seconds because they recognise a situation, not because they compute (Klein's recognition-primed decision model). The page hands the person a situation they can recognise.

Each rule below says what to do, why it works, and where it comes from. `--check` enforces the parts a program can measure; the five-second test and the timings catch the rest.

## 0. Ask fewer questions

Most of the time saved is in questions never asked.

| Ask the person when | Decide yourself and say so when |
|---|---|
| It depends on what they value or want (taste, priorities, risk they accept) | A fact, a convention of the codebase or a best practice settles it |
| It cannot be undone, or it reaches other people (deploy, delete, send, publish, spend) | It is easy to change later and nobody else sees it yet |
| They hold knowledge you cannot get (their customer, their plan, their constraint) | You could find out by reading, running or searching |
| They are accountable for the result | Any reasonable choice works and the difference is small |

- **Two kinds of doors** (Jeff Bezos, 2015 letter to shareholders). A one-way door cannot be walked back through: decide it carefully. A two-way door can: decide it fast, and most decisions are two-way doors. Put only the doors that need the person's values on the page.
- **Decision rights** (Bain's RAPID). Be clear who decides. When the person is not the one who needs to decide, do not ask; recommend and go on.
- Asking something the earlier records in `.hus-visual-decision/decisions/` already settle is a question too many.

## 1. Frame: one decision, one trade-off

- **One question decides one thing.** Two things in one question double the reading and halve the clarity.
- **Name the trade-off.** A decision is hard when each option wins on a different value (Tversky & Shafir 1992: when options conflict, people defer). Name the axis in `why` ("Speed now or fewer mistakes later"). Then the person only has to ask which side they are on.
- **Start from the person's goal, not from your parts** (Keeney's value-focused thinking; Hammond, Keeney & Raiffa, *Smart Choices*). "Where should the sign-in button go?", not "Which `AuthButton` placement variant?"
- **Write the question as a question** the person could answer aloud. It ends with a question mark.

## 2. Options: two or three real ones

- **Fewer options, faster answers.** Choice time grows with the number of options (the Hick–Hyman law), and too many options make people put the choice off (Iyengar & Lepper 2000). Two or three is the target; four is the ceiling. If you have more, you have not finished the analysis: drop the dominated ones (worse on every value) and merge the near-twins.
- **No straw options.** A clearly worse option added for contrast steers the choice (the decoy effect, Huber, Payne & Puto 1982), and a middle option added only to look moderate does too (the compromise effect, Simonson 1989). Every option must be one you would carry out without regret.
- **Mutually exclusive.** Picking one rules out the others. If two can go together, it is a `multi`.
- **"Keep it as it is" only when it is real.** Doing nothing is an option when it is a sensible choice, not by habit.
- **Widen before you narrow** (Heath & Heath, *Decisive*: widen your options). Consider many in your own work; put on the page only the two or three that survive.

## 3. The cue: one line that tells them which to pick

Every option gets `if`: the value that makes it right. "If you mostly use it on a phone." "If nobody else has seen it yet."

- **Take the best cue** (Gigerenzer & Goldstein 1996). Good fast decisions use one cue that separates the options, not a weighted sum of ten. `if` is that cue.
- **Same frame for every option.** Write all the cues the same way round and about the same kind of thing (Tversky & Kahneman 1981: the same fact framed as a gain or as a loss changes the choice). All "if you value …", not one gain and one fear.
- **A value, not a feature.** "If a reply in seconds matters most", not "Uses web sockets".
- **The cues must differ.** If two options have the same cue, one of them should go.

## 4. Recommend, and let the door decide the default

- **Recommend one.** Mark it `rec` and give `conf` (how sure you are: high, mid, low) and one line `recWhy`. A recommendation the person can accept with one key is the fastest path.
- **Two-way door: the recommendation is the default.** It is selected when the question opens, and Enter accepts it. Defaults are powerful because accepting them costs no effort (Johnson & Goldstein 2003; Thaler & Sunstein, *Nudge*). That power is fine when the choice is easy to change.
- **One-way door: an active choice.** Nothing is selected in advance, "decide for me" is not offered, and after a pick the page shows what will happen (`then`) and asks for a second press (enhanced active choice, Keller et al. 2011). The extra second is the point: a default on an irreversible action invites approval without thought (automation bias). Add `risk` for the most likely way it goes wrong (Klein's pre-mortem, 2007).
- **Say how sure you are.** A low `conf` tells the person their own view matters more here; a high one lets them move on.

## 5. When the options are close, say so

If you weighed the options and they come out close, set `close: true`. The page says the options are close and any of them is fine. When options are near-equal, the cost of a wrong pick is small, and the time spent deliberating is the real cost (Annie Duke, *How to Decide*: a hard-looking decision between close options is an easy one). Do not make the person discover this themselves.

## 6. A picture only when the difference is seen

- **Show the thing, not a description of it** when the options differ in how something looks or reads: a screen, a layout, a colour, a sentence. Recognising a picture is faster than reading about it (dual coding, Paivio).
- **No picture when it adds nothing.** Decorative or repeated pictures slow people down (Mayer's coherence principle: extra material hurts). If every option would get the same kind of diagram with small differences, use words.
- **The same kind of picture for every option**, at the same scale, so the eye compares like with like (Tufte: comparisons must be adjacent and on the same scale).
- **Point at the difference.** On an image, `mark` the spot that differs.

## 7. Words: a glance budget

The person reads in three moves: the question, the option labels, and the cue of the option they lean to. Write so each move is a glance.

| Field | Korean, Japanese, Chinese | Other languages | Target |
|---|---|---|---|
| `q` | 40 characters | 90 | About 25 / 50 |
| `why` | 50 | 110 | One clause |
| `label` | 16 | 32 | Two to four words |
| `if` | 30 | 70 | One condition |
| `recWhy` | 50 | 110 | One reason |
| Whole screen before "details" | 150 | 320 | |

- **Bottom line first** (BLUF, from military writing). Put the deciding word at the start of each line: people scan the first words of lines and skip the rest (Nielsen's F-pattern).
- **Concrete over abstract.** "12 names on one screen", not "higher density".
- **Words a stranger knows.** The reader has not seen this conversation. No labels from your own notes, no coined phrases, no names from code. A word that cannot be replaced goes in `terms` (at most three on a question).
- **Everything else goes in the fold.** `then`, `cost`, `risk` and `more` are shown when the person presses "Details"; most people never will.
- **No human-time estimates.** Do not write effort as days or weeks; Claude does the work. Write what changes and what the person has to check.

## 8. Name it, do not point

The reader opens the page cold. They have not seen this conversation, your notes or the other questions, and they may jump to any question from the top bar. You know what "this", "the folder above" and "those two" mean; the reader has to search for it, and when the thing is not on the screen they guess (the curse of knowledge: Camerer, Loewenstein & Weber 1989; Heath & Heath, *Made to Stick*). Readers make sense of a line by tying each word to something they already hold, and a word with nothing to tie to stops the reading (Kintsch & van Dijk 1978). Plain-language guidance says the same: concrete, familiar words, and the same word for the same thing every time (U.S. Federal Plain Language Guidelines).

- **Name the thing, every time.** Write its own name, even if the line before named it: the file (`CLAUDE.md`), the folder with an example path (`~/Projects`), the screen ("the Settings screen"), the button ("Save"), the option's label. Not "this", "that one", "these two", "the former", "the same one".
- **Do not point back into the conversation.** "What you said", "as mentioned", "the earlier plan", "the decision of November 10": the reader does not have them. Say the content: "Splitting rules by paragraph, as you asked".
- **No positions from the picture in your head.** "The upper folder", "the outer layer", "the three places" exist in your model of the design, not on the reader's screen. Say what it is: "the folder that holds your projects (`~/Projects`)". Positions on a picture that is shown are fine.
- **No names you made up while working.** Names you gave to parts of the design ("the drawer", "the chunk", "the app slot", "save to team") are notes, not language. Use the words the person used, or the words they see in the product. A made-up name that must stay goes in `terms`, and uses one of the three.
- **One name per thing.** Call a thing the same in `q`, labels, cues and Details. "Guide document", "rules" and "`CLAUDE.md`" for one file read as three things.
- **Both sides of a trade-off named.** A `why` written as "A or B" needs a subject on each side: "Claude reads only what the app shows, or the same files as in the terminal", not "only what is shown vs same as terminal".
- **An example beats a category.** "`~/Projects/CLAUDE.md`" is read in a glance; "instruction files in parent directories" has to be decoded.
- **Pointing at where the reader is, is fine:** "this computer", "this project", "this page".

| Points | Names |
|---|---|
| Should Claude also read the guide documents in the upper folders? | Should Claude also read `CLAUDE.md` in folders that hold the project, like `~/Projects/CLAUDE.md`? |
| Where do these two go? | Where do per-member rules and end-of-task checks go? |
| Same as what you said before | Split at each heading, as you asked on November 10 |

`--check` finds the common pointing words, for languages whose locale file has patterns (`check.near` on the lines seen at a glance, `check.far` everywhere). Made-up names and positions from your model are beyond a program; the five-second test asks the reader what real thing each name refers to.

## 9. Order the questions

- **What others depend on comes first.** A later question may only make sense once an earlier one is settled; do not ask it in the same batch if the answer changes its options.
- **One-way doors early**, while attention is fresh, and not buried after ten easy ones.
- **Up to about seven a page.** More than that is fine only when each is quick; otherwise split it into rounds.
- **A shared context once.** If the questions share a background, write it in `about`; it stays at the top of every screen, so no question has to repeat it.

## 10. The five-second test

Before opening the page, run the five-second test (Perfetto and Doncaster, *The UX Five-Second Rules*): show a fresh reader only what the page shows at a glance and ask what they understood. SKILL.md has the prompt. A question passes when a reader who knows nothing can say what is being decided and how the options differ after one reading.

## 11. Learn from the clock

The page measures how long each question took, from the moment it was shown until it was answered (time with the page hidden is not counted), and reports each time. A question over five seconds is listed as slow. That is feedback on the writing, not on the person (deliberate practice needs feedback on each attempt, Ericsson). Look at what the slow ones have in common before writing the next page:

| What you see | Likely cause | Fix |
|---|---|---|
| Slow and the person typed their own answer | The options missed what they wanted | Ask what they want first, or widen the options before narrowing |
| Slow and sent back for more information | A fact was missing | Put the missing fact in `why`, or find it yourself |
| Slow, recommendation taken in the end | The cues did not separate the options | Rewrite `if` as one value each, or mark it `close` |
| Slow, four options | Too many | Drop dominated options |
| Slow on a one-way door | Expected; the second press is deliberate | Check that `then` was clear |
| Slow on the first question only | Getting oriented | Improve `about` |
