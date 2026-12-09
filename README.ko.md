<p align="center"><img src="docs/readme-hero.ko.svg" alt="바탕화면 구석에 서서 '나 보지 말고 화면 봐라.' 하고 말하는 픽셀 양아치 깡" width="100%"></p>

<h1 align="center">🔥 kkang (깡)</h1>

<p align="center"><strong>화면에 떠서 일하라고 구박하는 픽셀 양아치.</strong><br>커밋, 할 일, 집중 타이머를 지켜보다가 하나하나 한마디씩 합니다.</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-6fa3dc" alt="MIT 라이선스"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Node.js-22%2B-5fae7d?logo=nodedotjs&amp;logoColor=white" alt="Node.js 22 이상"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&amp;logoColor=white" alt="TypeScript 7"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Electron-45-9feaf9?logo=electron&amp;logoColor=white" alt="Electron 45"></a>
  <img src="https://img.shields.io/badge/platform-macOS-lightgrey?logo=apple&amp;logoColor=white" alt="macOS에서 확인">
  <a href="README.md"><img src="https://img.shields.io/badge/language-EN%20%2F%20KO-f0c050" alt="영어와 한국어"></a>
</p>

<p align="center"><a href="README.md">English</a> · <strong>한국어</strong> &nbsp;|&nbsp; <a href="#실행">실행</a> · <a href="#보는-것">보는 것</a> · <a href="#메뉴바">메뉴바</a> · <a href="#무엇을-읽고-어디로-가나">읽는 것</a> · <a href="#개발">개발</a></p>

> **본인이 켜서 본인이 듣는 풍자 도구입니다.** 깡은 한 일과 안 한 일을 비꼽니다. 한 시간째 없는 커밋, 계속 미루는 할 일, 켜 놓고 자리를 뜬 집중 타이머 같은 것들입니다. 외모, 가족, 특정 집단은 건드리지 않고, 자기를 켠 사람에게만 말합니다.

| 🌶️ 수위 | 내용 |
|---|---|
| **순한맛** | 비꼬기만 하고 욕은 하지 않습니다. *"나 보지 말고 화면 봐라."* |
| **매운맛** | 같은 말에 욕이 붙습니다. |

처음 실행할 때 고르고, 메뉴바에서 언제든 바꿀 수 있습니다.

깡은 [8-bit Lab](https://github.com/turtle505/eightbit-lab)의 픽셀 사무실 구석에 서 있던 캐릭터입니다.

---

## 실행

Node 22 이상과 git이 필요합니다. 지금까지 macOS에서만 써 봤습니다.

```bash
npm install
npm start
```

깡이 화면 오른쪽 아래에, 다른 모든 창 위에 뜨고 메뉴바에 머리가 생깁니다. 끌어서 아무 데나 옮기면 그 자리를 기억합니다. 누르면 인사합니다. 깡 말고 창의 나머지 부분은 클릭이 뒤 창으로 그대로 통과합니다.

---

## 보는 것

| 신호 | 언제 말하나 |
|---|---|
| 🧾 **커밋** | 자리에 있는데 지켜보는 저장소의 마지막 커밋이 45분(순한맛 90분) 넘었을 때. 새 커밋에는 마지못한 한마디, `fix`나 `wip` 같은 메시지는 놀림 |
| 🚪 **자리 비움** | 5분 넘게 입력이 없다가 돌아왔을 때. 비운 동안에는 말하지 않음 |
| 📋 **할 일** | 안 끝낸 항목을 이름으로, 40분(순한맛 90분)쯤마다. 18시 이후에는 남은 개수 |
| ⏱️ **집중 타이머** | 25분. 2분 넘게 손을 놓으면 알아챔. 끝까지 하면 짧게 인정 |

잔소리 사이는 최소 8분(순한맛 20분), 한 시간에 최대 5번(순한맛 2번)이고, 집중 타이머 중에는 끼어들지 않습니다. 메뉴의 **1시간 조용히**로 입을 막을 수 있습니다.

---

## 메뉴바

macOS 메뉴바의 **깡 → 설정…**에서 바꿀 수 있습니다. Finder에서 **Kkang Settings.command**를 더블클릭하거나 프로젝트 폴더에서 `npm run settings`를 실행해도 설정창이 열립니다.

- **할 일…**: 오늘 목록을 엽니다. 안 끝낸 항목은 다음 날로 넘어가고, 끝낸 항목은 자정에 지워집니다.
- **집중 25분 시작** / **집중 중단**
- **지켜볼 저장소** → **추가…**: 폴더를 고릅니다. 그 저장소에 설정된 작성자의, 로컬 브랜치 최신 커밋을 읽습니다.
- **수위**: 순한맛 또는 매운맛
- **대사만 표시**를 켜면 깡이가 말할 때만 말풍선이 나타납니다. 다음 실행에도 선택이 유지됩니다.
- **크기**: 작게, 보통, 크게
- **언어**: 한국어 또는 English
- **1시간 조용히**
- **종료**

---

## 무엇을 읽고 어디로 가나

전부 내 컴퓨터 안에 머뭅니다. 네트워크 접속도, 계정도, AI 모델도 없습니다. 모든 대사는 `src/core/lines.ts`에 손으로 쓴 것입니다. 읽는 것은 시스템 유휴 시간과, 직접 고른 폴더에서 실행하는 `git log`뿐입니다. 설정과 할 일은 앱 데이터 폴더의 JSON 파일 하나에 저장됩니다(macOS: `~/Library/Application Support/kkang/kkang.json`).

---

## 개발

```bash
npm test            # vitest
npm run typecheck   # tsc --noEmit
npm run build       # esbuild → dist/
```

`src/core/`는 DOM, 시계, 파일을 쓰지 않는 순수 로직(대사, 잔소리 규칙, 할 일, 타이머)이고 Node에서 테스트합니다. `src/main/`은 Electron 메인 프로세스, `src/renderer/`는 세 화면입니다. 들여쓰기 2칸, 작은따옴표, 세미콜론.

시험해 볼 때 쓰는 환경 변수:

| 변수 | 효과 |
|---|---|
| `KKANG_FAST=1` | 1분이 1초로 흐르고, 대사가 터미널에도 찍힙니다 |
| `KKANG_DATA=<폴더>` | 실제 저장 위치 대신 이 폴더를 씁니다 |
| `KKANG_IDLE=<초>` | 유휴 시간을 항상 이 값으로 칩니다 |
| `KKANG_SHOT=<파일.png>` | `KKANG_SHOT_AFTER` ms(기본 3000) 뒤 깡 창을 그림으로 저장하고 종료합니다 |

모든 대사를 집단 비하 표현 목록과 대조하고, 순한맛 대사에 욕이 없는지 확인하는 테스트가 있습니다. 새 대사도 이 테스트를 거칩니다.

## 라이선스

MIT
