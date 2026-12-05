# hack-user-skills-exp-lens

Something outside your field feels off, but you cannot say what. Send a screenshot or the text with your feeling in a few words ("this part feels too big"). Claude splits the feeling into causes you can see, tells you what experts call it, writes it down as a criterion your project keeps, and checks every similar place against it.

## Install

```
/plugin marketplace add hack-vibe-x/hack-user-skills
/plugin install hack-user-skills-exp-lens@hack-user-skills
```

## Use

Send the material (screenshot, text, link or file) with how it feels, and ask why or what it is called: "this part feels too big, why? What do experts call this?". You can also run `/hack-user-skills-exp-lens:exp-lens`. It works for any field: screens, writing, video, charts, slides, code.

1. **Name it.** Claude says why it feels that way, in causes you can see or measure, and gives a table of expert terms: what each means, where it shows here, and where it comes from. It checks your project's rules: is this already a rule this place breaks, or a rule applied where it does not fit? If your feeling is too vague to start from ("I just don't like it"), it first asks on a web page what feels off, with options that point at the spot.
2. **Make it a criterion.** Say yes, and the criterion goes into your project's rule document (or `docs/criteria/<field>.md`): the principle under its expert name, what started it, examples from your project, where it does not apply, and how to check it.
3. **Check everything.** Every similar place is checked against it, and you get a table: fix first, fix next, fine, leave as is. Nothing is changed yet.
4. **Fix.** Say which to fix. Claude fixes them, checks again, and lists what only you can decide.

Claude stops after each step and goes on when you say so. Saying two at once ("make it a rule and check every screen") is fine.

The terms you learn are kept in a glossary for all your projects, so next time you can ask with the expert's word. Say "show my glossary" to see it.

## What is in it

| Path | Contents |
|---|---|
| `skills/exp-lens/SKILL.md` | The steps Claude follows |
| `skills/exp-lens/references/formats.md` | The shape of a criterion, a check report and the glossary |
| `skills/exp-lens/question-page/` | The question page: a copy of visual-decision's page, server and question rules. `BUNDLED.json` says which version it is a copy of |

## What it creates

| Where | What | Remove |
|---|---|---|
| Your project's rule document, or `docs/criteria/<field>.md` | The criteria you agreed to | Your documents; keep or delete them |
| `.hus-exp-lens/config.json` in the folder Claude was started in | Where this project keeps criteria for each field | Delete it; Claude asks again |
| `.hus-exp-lens/<date>-<topic>/` in the same folder | The question file, when Claude asked what felt off | Delete the folder. Add `.hus-exp-lens/` to `.gitignore` to keep it out of a repository |
| `.hus-visual-decision/decisions/` | The record of each question asked on the page | Your documents; keep or delete them |
| `~/.hus-exp-lens/glossary.md` | Your glossary of expert terms, for every project. `"glossary": false` in `~/.hus-exp-lens/config.json` turns it off | Say "delete my glossary", or delete the file |

## License

Apache License 2.0. See `LICENSE` and `NOTICE`.

---

# 한국어

전문 분야가 아닌 것에서 뭔가 불편한데 뭐라고 말해야 할지 모를 때 씁니다. 캡처나 글을 보내면서 느낌을 몇 마디로 적으면 됩니다("여기가 과도하게 큰 것 같아"). Claude가 그 느낌을 눈에 보이는 원인으로 나누고, 전문가들이 그걸 뭐라고 부르는지 알려 줍니다. 그다음 프로젝트에 남는 기준으로 적고, 비슷한 곳을 모두 그 기준으로 검수합니다.

## 설치

```
/plugin marketplace add hack-vibe-x/hack-user-skills
/plugin install hack-user-skills-exp-lens@hack-user-skills
```

## 쓰는 법

자료(캡처, 글, 링크, 파일)와 느낌을 보내고 왜 그런지, 뭐라고 부르는지 물어보세요. 예: "여기가 과도하게 크다고 느껴지는데 왜 그럴까? 전문가들은 이걸 뭐라고 해?" `/hack-user-skills-exp-lens:exp-lens`를 불러도 됩니다. 화면, 글, 영상, 차트, 발표 자료, 코드 등 분야는 가리지 않습니다.

1. **이름 붙이기.** 왜 그렇게 느껴지는지 눈으로 보거나 잴 수 있는 원인으로 설명하고, 전문용어 표를 줍니다. 표에는 뜻, 여기서 해당하는 곳, 출처가 들어갑니다. 프로젝트 규칙도 함께 봅니다. 이미 있는 규칙을 이곳이 어긴 건지, 맞지 않는 곳에 규칙이 넘쳐 적용된 건지 확인합니다. 느낌이 너무 막연하면("그냥 별로야") 먼저 웹 페이지에서 무엇이 불편한지 묻습니다. 보기마다 해당 부분을 짚어서 보여 줍니다.
2. **기준으로 만들기.** "응"이라고 하면 프로젝트의 규칙 문서(없으면 `docs/criteria/<분야>.md`)에 기준을 적습니다. 기준에는 다음이 들어갑니다.
   - 전문용어 이름을 붙인 원칙
   - 계기가 된 지적
   - 프로젝트에서 가져온 ❌/⭕ 예시
   - 적용하지 않는 곳
   - 확인하는 방법
3. **전체 검수.** 비슷한 곳을 모두 그 기준으로 보고 표로 알려 줍니다. 표는 먼저 고칠 것, 다음에 고칠 것, 괜찮은 곳, 그대로 둘 곳으로 나뉩니다. 이 단계에서는 아무것도 고치지 않습니다.
4. **고치기.** 무엇을 고칠지 말하면 고치고 다시 확인합니다. 사용자가 정해야 할 것은 따로 모아서 알려 줍니다.

단계마다 멈추고, 사용자가 말하면 다음으로 넘어갑니다. "규칙으로 만들고 전체 검수해 줘"처럼 두 단계를 한 번에 시켜도 됩니다.

배운 전문용어는 모든 프로젝트에 걸쳐 용어집에 쌓입니다. 다음에는 그 말로 직접 물을 수 있습니다. "내가 배운 용어 보여줘"라고 하면 용어집을 보여 줍니다.

## 들어 있는 것

| 위치 | 내용 |
|---|---|
| `skills/exp-lens/SKILL.md` | Claude가 따르는 순서 |
| `skills/exp-lens/references/formats.md` | 기준, 검수 보고, 용어집의 모양 |
| `skills/exp-lens/question-page/` | 질문 페이지. visual-decision의 페이지, 서버, 질문 규칙의 복사본이고, 어느 버전의 복사본인지는 `BUNDLED.json`에 적혀 있습니다 |

## 만드는 것

| 위치 | 내용 | 지우는 법 |
|---|---|---|
| 프로젝트의 규칙 문서, 또는 `docs/criteria/<분야>.md` | 동의한 기준 | 사용자 문서입니다. 두거나 지우세요 |
| Claude를 시작한 폴더의 `.hus-exp-lens/config.json` | 이 프로젝트에서 분야별 기준을 두는 곳 | 지우면 다음에 다시 묻습니다 |
| 같은 폴더의 `.hus-exp-lens/<날짜>-<주제>/` | 무엇이 불편한지 물었을 때의 질문 파일 | 폴더를 지우세요. 저장소에 넣지 않으려면 `.gitignore`에 `.hus-exp-lens/`를 넣으세요 |
| `.hus-visual-decision/decisions/` | 페이지에서 물은 질문마다 남는 기록 | 사용자 문서입니다. 두거나 지우세요 |
| `~/.hus-exp-lens/glossary.md` | 모든 프로젝트에 걸친 전문용어 용어집. `~/.hus-exp-lens/config.json`에 `"glossary": false`를 넣으면 쌓지 않습니다 | "용어집 지워줘"라고 하거나 파일을 지우세요 |

## 라이선스

Apache License 2.0입니다. `LICENSE`와 `NOTICE`를 보세요.
