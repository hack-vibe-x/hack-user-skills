# hack-user-skills-visual-decision

A Claude Code plugin: when Claude has a question for you, it asks in a local web page instead of terminal text, built so that each question takes under five seconds to answer. Claude does the analysis before the page opens; you only recognise which option fits what you want. You submit all your answers at once.

## Install

```
/plugin marketplace add hack-vibe-x/hack-user-skills
/plugin install hack-user-skills-visual-decision@hack-user-skills
```

Needs Node.js 18 or later, found as `node` on PATH. There are no packages to install. Without it the hooks do nothing and questions stay in the terminal. When the skill finds no Node.js, Claude says so and asks what you want: install it for you (`brew install node`, only when Homebrew is on the computer; never `sudo`), send you the command or https://nodejs.org, or go on without the page. Nothing is installed until you choose. Tested on macOS and Linux.

## How it works

1. Claude is about to ask you something (AskUserQuestion). The hook stops that and sends Claude to the skill. You can also say "ask me in the web UI".
2. The skill writes the question to a temp file and opens a page on `127.0.0.1`.
3. You press a number (or Enter for the recommendation), type your own answer, or send a question back ("I need more information", "I want other options", "Decide for me"). Then press **Send**.
4. Claude reads your answers and continues. The answers are also kept in `.hus-visual-decision/decisions/<date>-<name>.md` at the project root, so you and Claude can look back at what was decided.
5. In later sessions, Claude is told at the start that these records exist, and reads the one that covers what it is about to work on.

### What a question page shows

One question per screen, read in three glances: the question, the option labels, and the one-line cue under the option you lean to ("If most people come on a phone"). The design comes from decision science and from how experienced decision-makers work; `skills/visual-decision/references/craft.md` lists each rule with its source.

- **Two or three options**, four at most. Choice time grows with the number of options, so Claude drops options that are worse on every count before asking.
- **One cue per option**: the value that makes it the right one. You pick by recognising which value you hold, not by weighing a table.
- **The recommendation is ready on Enter** when the choice is easy to change later, with how sure Claude is and one line of why. Press a number key to choose another; the page moves on by itself.
- **What cannot be undone is asked differently.** Nothing is selected in advance, "decide for me" is not offered, and after you choose, the page shows what will happen and asks you to confirm.
- **"The options are close"** is said out loud when Claude found them near-equal, so you do not spend time on a choice that hardly matters.
- **A picture only where the difference is seen**: a screen, a sentence, a colour, a before and after. The same kind of picture for every option.
- **Short words, checked before the page opens.** Each part of a question has a character limit and the whole screen has a glance budget; abbreviations and names from code need a meaning (shown behind a small **?**). A fresh reader who knows nothing about your project takes a five-second test of the page first.
- **Details stay folded** (what happens, what you give up, what could go wrong) until you press Space.
- **Your own answer, "decide for me", or "ask me again"** are always one key away (W, D, R).
- **The page times each answer** (only while it is on screen) and tells Claude which questions took over five seconds, so the next page is written better. The review screen shows every answer with its time; add a note to any of them, then send.

It is on in every project once installed. To turn it off in one project only, run this in that project (it writes `.claude/settings.local.json` there; other projects stay on):

```
claude plugin disable hack-user-skills-visual-decision --scope local
```

Turn it back on with `enable` and the same options. Or just tell Claude "turn off web questions in this project".

## What is in it

| Path | Contents |
|---|---|
| `hooks/` | One hook sends AskUserQuestion to the skill; another, at session start, tells Claude that `.hus-visual-decision/decisions/` exists (only when it does). Both run with `node` |
| `skills/visual-decision/` | The skill, the page, the server, the question file format, and the language files (`en`, `ko`) |
| `samples/` | A sample page (pictures, a close call, colours, a checklist, a decision that cannot be undone), in English and Korean |

Try the sample from this folder: `node skills/visual-decision/scripts/serve.mjs samples/decisions.json --keep`

The page stops waiting when you press **Cancel these decisions**, when it has been closed for a minute, or after an hour without a submit. Choices made so far stay in your browser for the next time.

## What it creates

| Where | What | Remove |
|---|---|---|
| A temp folder, e.g. `/tmp/hus-visual-decision/` | The question files Claude writes | The system clears it, or delete it |
| Browser storage for `127.0.0.1:<port>` | Choices in progress, under `hus-visual-decision:<question file name>`. Removed on submit | Clear site data for `127.0.0.1` |
| `.hus-visual-decision/decisions/` at the project root (the git root, or the working folder) | One Markdown file per submitted batch. Commit it to share decisions with your team, or add `.hus-visual-decision/` to `.gitignore` to keep them on your machine | Your documents; keep or delete them |

Before 0.7.0 records went to `docs/decisions/`, and `.hus-visual-decision/` also held `config.json`, `pending/` and `answers/`. Those are no longer used: move old records with `mkdir -p .hus-visual-decision && mv docs/decisions .hus-visual-decision/decisions`, and delete the rest.

## Version history

Each release is tagged `visual-decision-v<version>` in this repository.

| Version | Date | What changed |
|---|---|---|
| 1.1.1 | 2026-12-17 | When the first port was taken, the page printed and opened that address before the real one, so the person could land on another program and the real page closed unanswered. Only the address in use is printed and opened now |
| 1.1.0 | 2026-12-17 | Questions name things instead of pointing at them: a new rule in `references/craft.md` ("Name it, do not point"), `--check` refuses words such as "these two", "the folder above" and "as mentioned" (patterns per language in the locale files), and the five-second test asks the reader what real thing each name refers to. The page's own words say what each button does ("Let Claude decide", "Use what I wrote", "Confirm my picks") |
| 1.0.0 | 2026-12-17 | Rebuilt so each question is answered in under five seconds, on rules from decision science (`references/craft.md`): one question per screen; two to four options, each with a one-line "if" cue; the recommendation selected and taken with Enter on decisions that are easy to change; an active choice and a second press with what will happen on those that cannot be undone; "the options are close"; pictures only where the difference is seen (image with a marked spot, html, text, before and after, colour); keys for everything; a glance budget checked before the page opens and a five-second test by a fresh reader; the time of each answer reported to Claude, with the slow ones listed. The question file format is new: `pick` and `multi` only, and files written for 0.x no longer open |
| 0.10.0 | 2026-11-19 | Plain words everywhere, not only in the summary: rules for every label (no names from Claude's own notes, no coined phrases, one idea per sentence), a **?** that explains a word on the page, a check that refuses a question file with a missing summary, unexplained abbreviations or code names, and run-on sentences, and a cold read of the page text (`--text`) by a reader who knows nothing about the project. The page's own wording and the samples were simplified |
| 0.9.0 | 2026-11-19 | Question pages in three layers (plain words first, then what you need to choose, then details folded away). What your choice will do is shown in plain words; decisions that are costly or impossible to undo ask "Is this what you mean?" before you move on. A badge for how hard each decision is to undo, an overview when there are three or more decisions, "write my own" and "I can't decide" as their own cards under the options (only one kind of answer at a time), rows only where options differ, ranges and how sure Claude is, a conditional recommendation, and new pictures (before/after, timeline, what else is affected, step-by-step story, "3 in 100" grids). The review lets you mark what decided each answer, and the record keeps it with how to undo and how to check it worked. One meaning per colour; view options folded into "View settings". Older question files work unchanged |
| 0.8.0 | 2026-11-13 | Checks for Node.js at session start and asks before installing anything |
| 0.7.1 | 2026-11-12 | Drawings fit their content, units follow the number as written, the phone question list keeps the current question in view |
| 0.7.0 | 2026-11-12 | Every AskUserQuestion goes to the page; your own answer on pick questions; each submit kept as one Markdown file in `.hus-visual-decision/decisions/`; config, drafts and answer files removed |
| 0.6.0 | 2026-11-12 | The server stops (Cancel, time limit, page closed) and says why; `--check` validates question files; answers are checked against the questions |
| 0.4.0 and earlier | | Before the plugins were collected into this repository |

## License

Apache License 2.0. See `LICENSE` and `NOTICE`.

---

# 한국어

Claude가 물어볼 것이 생기면 터미널 글 대신 로컬 웹 화면으로 묻는 Claude Code 플러그인입니다. 질문 하나에 5초가 넘지 않게 만듭니다. 따져 보는 일은 화면을 열기 전에 Claude가 다 하고, 사람은 어느 선택지가 내가 원하는 것인지 알아보기만 합니다. 다 고르면 한 번에 넘깁니다.

## 설치

```
/plugin marketplace add hack-vibe-x/hack-user-skills
/plugin install hack-user-skills-visual-decision@hack-user-skills
```

Node.js 18 이상이 PATH에 `node`로 있어야 합니다. 따로 깔 패키지는 없습니다. 없으면 훅은 아무 일도 하지 않고 질문은 터미널에서 합니다. 스킬이 Node.js를 찾지 못하면 Claude가 알리고 무엇을 할지 묻습니다: 대신 설치(`brew install node`, Homebrew가 있을 때만, `sudo`는 쓰지 않음), 명령이나 https://nodejs.org 보내 주기, 화면 없이 계속하기. 고르기 전에는 아무것도 설치하지 않습니다. macOS와 Linux에서 시험했습니다.

## 동작

1. Claude가 질문하려고 하면(AskUserQuestion) 훅이 그 질문을 막고 스킬로 보냅니다. "웹으로 물어봐"라고 해도 됩니다.
2. 스킬이 질문을 임시 파일로 쓰고 `127.0.0.1`에 화면을 띄웁니다.
3. 숫자 키로 고르거나(추천은 Enter), 직접 적거나, 질문을 돌려보냅니다("정보가 더 필요해요", "다른 선택지를 원해요", "알아서 정해 주세요"). 그리고 **보내기**를 누릅니다.
4. Claude가 답을 읽고 이어서 일합니다. 답은 프로젝트 루트의 `.hus-visual-decision/decisions/<날짜>-<이름>.md`에도 남아, 나중에 무엇을 정했는지 다시 볼 수 있습니다.
5. 다음 세션부터는 시작할 때 Claude에게 이 기록이 있다고 알려 주고, Claude는 하려는 일에 해당하는 기록을 읽습니다.

### 질문 화면에 보이는 것

화면 하나에 질문 하나. 세 번 훑어보면 끝납니다: 질문, 선택지 이름, 그리고 마음이 가는 선택지 아래의 한 줄 기준("휴대폰으로 많이 들어온다면"). 결정 과학과 결정을 많이 해 본 사람들의 방식에서 가져온 설계이고, 규칙마다 근거는 `skills/visual-decision/references/craft.md`에 있습니다.

- **선택지는 두세 개**, 많아야 네 개. 선택지가 늘수록 고르는 시간이 길어지므로, 모든 면에서 못한 선택지는 Claude가 묻기 전에 뺍니다.
- **선택지마다 기준 한 줄**: 그 선택지가 맞는 경우. 표를 따져 보는 대신 내가 어느 쪽을 원하는지 알아보고 고릅니다.
- **나중에 바꿀 수 있는 결정은 추천이 미리 골라져 있어** Enter 한 번이면 됩니다. Claude가 얼마나 확신하는지와 이유 한 줄이 붙습니다. 다른 것을 고르려면 숫자 키를 누르면 되고, 다음 질문으로 저절로 넘어갑니다.
- **되돌릴 수 없는 결정은 다르게 묻습니다.** 미리 골라 둔 것이 없고, "맡길게요"도 없으며, 고르면 무슨 일이 생기는지 보여 준 뒤 한 번 더 확정을 받습니다.
- **"차이가 작아요"**: Claude가 따져 보니 선택지가 거의 같을 때 그렇게 말해 줍니다. 별 차이 없는 선택에 시간을 쓰지 않게요.
- **그림은 차이가 눈에 보일 때만**: 화면, 문장, 색, 바뀌기 전과 후. 모든 선택지에 같은 종류의 그림을 붙입니다.
- **짧은 말, 화면을 열기 전에 검사.** 질문의 부분마다 글자 수 제한이 있고, 화면 전체에도 한눈 예산이 있습니다. 약어나 코드 이름에는 뜻을 달아야 하고(작은 **?** 뒤에 보임), 프로젝트를 전혀 모르는 새 읽는이가 먼저 5초 테스트를 합니다.
- **자세한 것은 접어 둡니다**(고르면 생기는 일, 포기하는 것, 생길 수 있는 문제). Space를 누르면 펼쳐집니다.
- **직접 쓰기, 맡길게요, 다시 물어봐 줘**는 늘 키 하나(W, D, R)로 할 수 있습니다.
- **답마다 걸린 시간을 잽니다**(화면이 보이는 동안만). 5초가 넘은 질문은 Claude에게 알려서, 다음 화면을 더 잘 쓰게 합니다. 확인 화면에서 모든 답과 시간을 보고, 원하면 메모를 달아 보냅니다.

설치하면 모든 프로젝트에서 켜집니다. 한 프로젝트에서만 끄려면 그 프로젝트에서 다음을 실행합니다. 그 프로젝트의 `.claude/settings.local.json`에만 적히고, 다른 프로젝트는 그대로 켜져 있습니다.

```
claude plugin disable hack-user-skills-visual-decision --scope local
```

다시 켜려면 같은 옵션으로 `enable`을 실행합니다. Claude에게 "이 프로젝트에서는 웹으로 묻지 마"라고 해도 됩니다.

## 들어 있는 것

| 위치 | 내용 |
|---|---|
| `hooks/` | AskUserQuestion을 스킬로 보내는 훅, 세션을 시작할 때 `.hus-visual-decision/decisions/`가 있음을 Claude에게 알리는 훅(폴더가 있을 때만). 둘 다 `node`로 실행합니다 |
| `skills/visual-decision/` | 스킬 본문, 화면, 서버, 질문 파일 형식, 언어 파일(`en`, `ko`) |
| `samples/` | 그림 비교, 차이 작은 선택, 색, 여러 개 고르기, 되돌릴 수 없는 결정이 든 영어·한국어 샘플 |

샘플 보기(이 폴더에서): `node skills/visual-decision/scripts/serve.mjs samples/decisions.ko.json --keep`

화면에서 **결정 그만두기**를 누르거나, 화면을 닫고 1분이 지나거나, 제출 없이 1시간이 지나면 서버가 멈춥니다. 고르던 답은 브라우저에 남아 다음에 다시 열면 되살아납니다.

## 만드는 것

| 위치 | 내용 | 지우는 법 |
|---|---|---|
| 임시 폴더(예: `/tmp/hus-visual-decision/`) | Claude가 쓰는 질문 파일 | 시스템이 비우거나, 직접 지웁니다 |
| `127.0.0.1:<포트>`의 브라우저 저장소 | 고르던 답. 키는 `hus-visual-decision:<질문 파일 이름>`. 제출하면 지워집니다 | `127.0.0.1`의 사이트 데이터를 지웁니다 |
| 프로젝트 루트(git 루트, 없으면 작업 폴더)의 `.hus-visual-decision/decisions/` | 제출한 묶음마다 마크다운 파일 하나. 팀과 결정을 나누려면 커밋하고, 이 컴퓨터에만 두려면 `.hus-visual-decision/`을 `.gitignore`에 넣습니다 | 사용자 문서입니다. 두거나 지웁니다 |

0.7.0 전에는 기록이 `docs/decisions/`에 쌓였고, `.hus-visual-decision/`에는 `config.json`, `pending/`, `answers/`도 있었습니다. 이것들은 이제 쓰지 않습니다. 예전 기록은 `mkdir -p .hus-visual-decision && mv docs/decisions .hus-visual-decision/decisions`로 옮기고, 나머지는 지우면 됩니다.

## 버전 기록

릴리스마다 이 저장소에 `visual-decision-v<버전>` 태그가 붙습니다.

| 버전 | 날짜 | 바뀐 것 |
|---|---|---|
| 1.1.1 | 2026-12-17 | 첫 포트가 이미 쓰이고 있으면 그 주소를 실제 주소보다 먼저 알리고 열어서, 다른 프로그램 화면이 뜨고 진짜 페이지는 답 없이 닫힐 수 있었음. 이제 실제로 쓰는 주소만 알리고 엶 |
| 1.1.0 | 2026-12-17 | 질문이 가리키지 않고 이름을 대게 함: `references/craft.md`에 "가리키지 말고 이름을 대라" 규칙을 넣고, `--check`가 "이 둘", "위쪽 폴더", "말씀하신" 같은 말을 막으며(언어별 패턴은 locale 파일에), 5초 테스트에서 읽는이가 이름마다 실제로 무엇을 가리키는지 말하게 함. 화면의 버튼 문구도 하는 일을 그대로 말함("Claude에게 맡기기", "적은 답으로 정하기", "고른 것으로 확정") |
| 1.0.0 | 2026-12-17 | 질문마다 5초 안에 답할 수 있게 결정 과학의 규칙(`references/craft.md`)으로 다시 만듦: 화면 하나에 질문 하나, 선택지 2–4개와 선택지마다 "~라면" 기준 한 줄, 바꾸기 쉬운 결정은 추천을 미리 골라 두고 Enter로 받기, 되돌릴 수 없는 결정은 직접 고르고 무슨 일이 생기는지 본 뒤 한 번 더 확정, "차이가 작아요" 표시, 차이가 눈에 보일 때만 그림(표시한 부분이 있는 이미지, html, 글, 전과 후, 색), 모든 동작에 키, 화면을 열기 전 한눈 예산 검사와 새 읽는이의 5초 테스트, 답마다 걸린 시간을 Claude에게 알리고 느린 질문을 따로 표시. 질문 파일 형식이 새로 바뀜: `pick`과 `multi`만 있고, 0.x용 파일은 더 열리지 않음 |
| 0.10.0 | 2026-11-19 | 요약뿐 아니라 모든 글을 쉬운 말로: 모든 라벨에 적용되는 규칙(Claude가 작업하며 붙인 이름 금지, 지어낸 표현 금지, 한 문장에 한 가지), 화면에서 말뜻을 알려 주는 **?**, 쉬운 말 요약이 없거나 설명 없는 약어·코드 이름·늘어진 문장이 있는 질문 파일 거부, 프로젝트를 모르는 읽는이가 화면 글을 먼저 읽어 보는 단계(`--text`). 화면 자체의 문구와 샘플도 쉽게 고침 |
| 0.9.0 | 2026-11-19 | 질문 화면을 세 층으로 나눔(먼저 쉬운 말, 다음 고르는 데 필요한 것, 나머지는 접어 둠). 고르면 그 답이 무엇을 하게 되는지 쉬운 말로 보여 주고, 되돌리려면 품이 들거나 되돌릴 수 없는 결정은 "이걸 의도한 게 맞나요?"에 답해야 넘어감. 결정마다 되돌리기 어려운 정도 표시, 결정이 3개 이상이면 한눈에 보기, 선택지 아래 "직접 적을게요"·"못 고르겠어요" 카드(답은 셋 중 하나만), 차이 나는 행만 보이기, 범위와 확신도, 조건이 붙은 추천, 새 그림(전/후 비교, 타임라인, 함께 영향받는 것, 단계별 장면, "100번 중 3번" 그림). 확인 화면에서 무엇이 결정적이었는지 표시하고, 기록에 되돌리는 법과 잘 됐는지 확인하는 법을 함께 남김. 색마다 뜻 하나, 보기 조작은 "보기 설정"으로 접음. 예전 질문 파일도 그대로 동작 |
| 0.8.0 | 2026-11-13 | 세션을 시작할 때 Node.js를 점검하고, 설치는 묻고 나서만 함 |
| 0.7.1 | 2026-11-12 | 그림이 내용에 맞는 높이로 그려짐, 단위가 적은 그대로 숫자 뒤에 붙음, 폰에서 질문 목록이 지금 질문을 보여 줌 |
| 0.7.0 | 2026-11-12 | 모든 AskUserQuestion을 웹 화면으로 보냄, 고르기 질문에 직접 답 적기, 제출할 때마다 `.hus-visual-decision/decisions/`에 마크다운 파일 하나로 남김, 설정·임시 답 파일 정리 |
| 0.6.0 | 2026-11-12 | 서버가 멈출 때(그만두기, 시간 제한, 화면 닫힘) 이유를 알림, `--check`로 질문 파일 검사, 받은 답을 질문과 맞춰 봄 |
| 0.4.0 이전 | | 플러그인들을 이 저장소로 모으기 전 |

## 라이선스

Apache License 2.0입니다. `LICENSE`와 `NOTICE`를 보세요.
