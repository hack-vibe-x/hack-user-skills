# Formats

Write all of these in the user's language. Keep each expert term in its original form next to the plain words, as in `visual hierarchy`. The headings and labels below are shown in English; use the equivalent words in the user's language.

## Criterion

One criterion is one section of the project's rule document. When that document already has its own style (numbering, heading form, how examples are marked), follow it and keep only what is missing from this shape.

```markdown
## Rule <n>. <principle in plain words> (<core expert term>)

<One paragraph: the principle; what breaks when it is not kept; the expert name for that failure, in italics.>
(<YYYY-MM-DD> <the person>'s note: <what they pointed at, in one sentence, with the measured cause>.)

- **<item in plain words> (<expert term>).** <what to do, concretely, with a number or limit where there is one>. ❌ <a real example from this project> ⭕ <what it should be>
- **<item> (<term>).** ...

**Does not apply to:**
- <place or kind of place where following this rule would do harm, and why in a few words>

**How to check:** <one or two actions anyone can do: a measurement, a squint test, reading each button and asking a question>.
```

Rules for the content:

- Items are things a person can see and check, not values ("make it clean" is not an item).
- Every ❌ and ⭕ comes from this project. Every number, threshold, file and name in them is looked up, and you can say where it is.
- If the document has a checklist, add one line: `- [ ] <rule n>: <the check, as a question with a yes/no answer>`.
- If the document has a terms table, add a row per new term: `| <term> | <meaning in plain words> |`.

## Check report

Given in the reply (and, if the person asks, saved to `<work>/check.md`).

```markdown
Checked <n> <places> against rule <n> (<how: at which width or setting, read in full, ...>). Nothing was changed.

**Fix first**

| Place | Problem (what was seen or measured) | Item broken | Direction |
|---|---|---|---|

**Fix next**

| Place | Problem | Item broken |
|---|---|---|

**Fine:** <places>.

**Leave as they are:** <places where the rule does not apply, and which "does not apply" item covers them>.

**Broken on the way:** <bugs or failures found while checking, with where and the error>.
```

"Fix first" is what the person meets most often or what makes them decide wrongly; "fix next" is the rest. Leave out any empty group.

## Glossary

`~/.hus-exp-lens/glossary.md`. One file for every project; newest term at the top of its field.

```markdown
# <"My expert terms" in the user's language>

## <field>

### <term (original)>
<meaning in one plain sentence>
- <YYYY-MM-DD> · <project folder name> · <the spot and feeling it named, in the person's words> → <criterion and where it is, if one was written>
```
