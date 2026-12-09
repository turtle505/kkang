// Everything Kang says. Whole sentences per language (Korean particles don't swap word for word), picked at use
// time so a language switch takes effect on the next line. A line marked `hot` has profanity and is left out at
// the mild level. He mocks what you did or didn't do: nothing here goes after looks, family or any group of
// people, and nothing threatens anyone (test/core.test.ts checks the word lists).
import { tr } from './i18n.ts';

export type Spice = 'mild' | 'spicy';

export type Kind =
  | 'hello'
  | 'greet'
  | 'poke'
  | 'nocommit'
  | 'commit'
  | 'lazycommit'
  | 'back'
  | 'todo'
  | 'todoLate'
  | 'todoDone'
  | 'allDone'
  | 'focusStart'
  | 'focusSlack'
  | 'focusDone'
  | 'focusQuit'
  | 'mutter'
  | 'shush'
  | 'watch';

export const KINDS: readonly Kind[] = [
  'hello', 'greet', 'poke', 'nocommit', 'commit', 'lazycommit', 'back', 'todo', 'todoLate', 'todoDone', 'allDone',
  'focusStart', 'focusSlack', 'focusDone', 'focusQuit', 'mutter', 'shush', 'watch',
];

/** what a line may mention */
export interface LineCtx {
  /** how long, in minutes (no commit for, away for, focused for) */
  min?: number;
  /** a to-do's text */
  item?: string;
  /** open to-dos */
  left?: number;
  /** a commit's subject */
  subject?: string;
  /** after six in the evening */
  night?: boolean;
}

export interface Line {
  ko: string;
  en: string;
  hot?: true;
}

const clip = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** "47분" / "47 minutes", "2시간 10분" / "2 h 10 min" */
export const span = (minutes: number): { ko: string; en: string } => {
  const m = Math.max(1, Math.round(minutes));
  if (m < 60) return { ko: `${m}분`, en: m === 1 ? '1 minute' : `${m} minutes` };
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (!r) return { ko: `${h}시간`, en: h === 1 ? '1 hour' : `${h} hours` };
  return { ko: `${h}시간 ${r}분`, en: `${h} h ${r} min` };
};

/** every line of one kind, both levels */
export function pool(kind: Kind, c: LineCtx = {}): Line[] {
  const d = span(c.min ?? 1);
  const item = clip(c.item ?? '', 24);
  const s = clip(c.subject ?? '', 30);
  const n = c.left ?? 0;
  switch (kind) {
    case 'hello':
      return [
        { ko: '왔냐. 오늘은 좀 해라.', en: "You're here. Do some work today." },
        { ko: '켰으면 일해라. 나 구경하지 말고.', en: 'You started me, so work. Stop staring.' },
        { ko: '하… 또 하루 시작이네.', en: '*sigh* Another day of this.' },
        { ko: '왔냐, 새끼야. 오늘은 또 뭘 말아먹을 거냐.', en: "You're here, dumbass. What are you ruining today?", hot: true },
        { ko: '씨발, 오늘도 니 일하는 꼴을 봐야 되냐.', en: 'Fuck, I have to watch you work again today?', hot: true },
      ];
    case 'greet':
      return c.night
        ? [
            { ko: '이 시간까지 남아서 한 게 그거냐, 멍청아?', en: "You stayed this late and that's all you did, genius?" },
            { ko: '집에 안 가냐? 갈 데도 없냐.', en: 'Not going home? Nowhere to go?' },
            { ko: '낮에 놀다가 이제 와서 바쁜 척하냐?', en: 'Goofed off all day and now you act busy?' },
            { ko: '집에 안 가냐? 갈 데도 없냐, 새끼야.', en: 'Not going home? Nowhere to go, dumbass?', hot: true },
            { ko: '야근한다고 일 잘하는 줄 아네, 씨발.', en: 'Thinks working late makes them good at it. Fuck.', hot: true },
            { ko: '낮에 처놀다가 이제 와서 바쁜 척하냐?', en: 'Screwed around all damn day and now you act busy?', hot: true },
          ]
        : [
            { ko: '하… 또 왔네.', en: 'Ugh. You again.' },
            { ko: '뭘 봐. 할 일 없냐?', en: 'What are you looking at? Nothing to do?' },
            { ko: '나 누를 시간에 일을 해라.', en: 'Use the time you spend poking me to work.' },
            { ko: '에휴. 오늘은 또 뭘 미뤘냐.', en: '*sigh* What did you put off today?' },
            { ko: '하… 한심한 새끼 또 왔네.', en: 'Ugh. The pathetic bastard is back.', hot: true },
            { ko: '뭘 봐 새끼야, 할 일 없냐?', en: 'What are you looking at, dumbass? Nothing to do?', hot: true },
            { ko: '또 징징대러 왔냐? 존나 지겹다 진짜.', en: "Here to whine again? I'm so fucking tired of you.", hot: true },
            { ko: '니가 그러니까 일이 안 끝나는 거야, 새끼야.', en: 'This is exactly why you never finish anything, dumbass.', hot: true },
            { ko: '한 줄도 안 쓴 새끼가 나는 왜 눌러.', en: "Not one line written and you're poking me, you bastard?", hot: true },
            { ko: '에휴, 그 대가리로 여기까지는 어떻게 왔냐.', en: 'How the hell did you get this far with that brain?', hot: true },
            { ko: '변명 들어 줄 시간 없다, 꺼져.', en: 'No time for your excuses. Piss off.', hot: true },
            { ko: '오늘은 또 뭘 말아먹었냐, 씨발.', en: 'So what did you fuck up today?', hot: true },
          ];
    case 'poke':
      return [
        { ko: '그만 눌러.', en: 'Stop poking me.' },
        { ko: '누르는 게 일이냐.', en: 'Is poking me your job now?' },
        { ko: '한 번만 더 눌러 봐라.', en: 'Poke me one more time. Go on.' },
        { ko: '그만 눌러, 씨발.', en: 'Stop fucking poking me.', hot: true },
        { ko: '할 일 없냐, 새끼야. 꺼져.', en: 'Nothing to do, dumbass? Piss off.', hot: true },
      ];
    case 'nocommit':
      return [
        { ko: `${d.ko}째 커밋이 없네. 오늘도 말아먹냐.`, en: `No commit in ${d.en}. Blowing it again today?` },
        { ko: `마지막 커밋이 ${d.ko} 전이다. 그동안 뭐 했냐.`, en: `Your last commit was ${d.en} ago. What have you been doing?` },
        { ko: `${d.ko} 동안 커밋 하나 없네. 화면만 본다고 일이 되냐.`, en: `${d.en} without a single commit. Staring at the screen isn't work.` },
        { ko: `${d.ko}째 조용하네. 커밋하는 법을 잊었냐.`, en: `Quiet for ${d.en}. Forgot how to commit?` },
        { ko: `${d.ko}째 커밋이 없다, 씨발. 손이 없냐.`, en: `${d.en} with no commit. Fuck. Lost your hands?`, hot: true },
        { ko: `${d.ko} 동안 뭘 처했길래 커밋이 하나도 없냐, 새끼야.`, en: `What the hell did you do for ${d.en} with zero commits, dumbass?`, hot: true },
        { ko: `커밋 안 한 지 ${d.ko} 됐다. 존나 느긋하네.`, en: `${d.en} since your last commit. Real fucking relaxed.`, hot: true },
      ];
    case 'commit':
      return [
        { ko: '오, 커밋했네. 해가 서쪽에서 뜨겠다.', en: 'Oh, a commit. Pigs must be flying.' },
        { ko: '하나 했다고 쉬지 마라.', en: "One commit doesn't earn you a break." },
        { ko: '그래, 그렇게 하는 거다. 다음.', en: "Right, that's how it's done. Next." },
        { ko: '됐다. 계속해.', en: 'Fine. Keep going.' },
        { ko: '드디어 하나 했냐. 존나 오래 걸리네.', en: 'Finally one commit. Took you fucking long enough.', hot: true },
        { ko: '커밋 하나에 생색내지 마라, 새끼야.', en: "Don't act proud over one commit, dumbass.", hot: true },
      ];
    case 'lazycommit':
      return [
        { ko: `"${s}"? 그게 커밋 메시지냐.`, en: `"${s}"? You call that a commit message?` },
        { ko: `커밋 메시지가 "${s}"? 석 달 뒤에 니가 운다.`, en: `A commit message that says "${s}"? You'll cry in three months.` },
        { ko: `"${s}". 성의가 넘친다, 아주.`, en: `"${s}". So much effort. Wow.` },
        { ko: `"${s}"? 메시지 쓰는 게 그렇게 귀찮냐, 씨발.`, en: `"${s}"? Is writing a message that much fucking effort?`, hot: true },
        { ko: `커밋 메시지 꼬라지 봐라. "${s}".`, en: `Look at this shit commit message. "${s}".`, hot: true },
      ];
    case 'back':
      return [
        { ko: `${d.ko} 만에 왔네. 어디 갔다 왔냐.`, en: `Back after ${d.en}. Where were you?` },
        { ko: `${d.ko} 자리 비웠다. 화장실에서 살았냐.`, en: `Gone for ${d.en}. Did you move into the bathroom?` },
        { ko: `어, 살아 있었네. ${d.ko} 동안 안 보이더니.`, en: `Oh, you're alive. Didn't see you for ${d.en}.` },
        { ko: `쉬는 건 잘하네. ${d.ko}씩이나.`, en: `You're good at breaks, at least. ${d.en} of it.` },
        { ko: `${d.ko} 동안 어디서 처놀다 왔냐.`, en: `Where the hell were you screwing around for ${d.en}?`, hot: true },
        { ko: `${d.ko} 만에 기어들어 오네, 새끼가.`, en: `Crawling back after ${d.en}, you bastard.`, hot: true },
      ];
    case 'todo':
      return [
        { ko: `"${item}" 아직도 안 했냐.`, en: `Still haven't done "${item}"?` },
        { ko: `"${item}" 언제 할 건데. 내일? 모레?`, en: `When are you doing "${item}"? Tomorrow? Next week?` },
        { ko: `목록에 "${item}" 적어 놓고 구경만 하네.`, en: `Wrote "${item}" on the list and now you just look at it.` },
        { ko: `"${item}" 안 하냐, 새끼야. 적기만 하면 끝이냐.`, en: `Not doing "${item}", dumbass? Writing it down isn't doing it.`, hot: true },
        { ko: `"${item}" 존나 오래 붙들고 있네.`, en: `You've been sitting on "${item}" for fucking ever.`, hot: true },
        { ko: `씨발, "${item}" 하나를 못 끝내냐.`, en: `Fuck, you can't even finish "${item}"?`, hot: true },
      ];
    case 'todoLate':
      return [
        { ko: `해 다 졌는데 ${n}개 남았다.`, en: `The sun is down and you have ${n} left.` },
        { ko: `오늘 할 일 ${n}개 그대로다. 오늘이 몇 시간 남았는지는 아냐.`, en: `${n} still on today's list. Know how many hours today has left?` },
        { ko: `${n}개 남았다. 내일의 너한테 떠넘기게?`, en: `${n} left. Dumping them on tomorrow's you?` },
        { ko: `저녁인데 ${n}개 남았다, 씨발. 하루 종일 뭐 했냐.`, en: `It's evening and ${n} left. Fuck. What did you do all day?`, hot: true },
        { ko: `${n}개 남기고 퇴근할 생각이냐, 새끼야.`, en: `Planning to leave with ${n} undone, dumbass?`, hot: true },
      ];
    case 'todoDone':
      return [
        { ko: `"${item}" 끝냈냐. 그래, 하나는 했네.`, en: `Finished "${item}"? Fine, that's one.` },
        { ko: '오, 줄 하나 그었네. 다음 거.', en: 'Oh, crossed one off. Next.' },
        { ko: '그거 하나 하는 데 그렇게 걸렸냐.', en: 'That one thing took you that long?' },
        { ko: '하나 끝낸 거 가지고 좋아하지 마라, 새끼야.', en: "Don't get happy over finishing one, dumbass.", hot: true },
        { ko: '드디어. 존나 오래 걸렸다.', en: 'Finally. Took fucking forever.', hot: true },
      ];
    case 'allDone':
      return [
        { ko: '다 했냐? …뭐, 오늘은 봐준다.', en: "All done? …Fine, I'll let today slide." },
        { ko: '목록이 비었네. 내일은 더 적어라.', en: 'The list is empty. Write more tomorrow.' },
        { ko: '다 끝냈네. 씨발, 할 수 있으면서 왜 맨날 그러냐.', en: 'All done. Fuck, so you can do it. Why are you always like that?', hot: true },
      ];
    case 'focusStart':
      return [
        { ko: `${d.ko}이다. 딴짓하면 본다.`, en: `${d.en}. I'm watching.` },
        { ko: `그래, ${d.ko}만 사람답게 해 봐라.`, en: `Fine. Act like a functioning person for ${d.en}.` },
        { ko: `${d.ko}. 그 사이에 딴짓하면 가만 안 둔다, 새끼야.`, en: `${d.en}. Slack off and you'll hear about it, dumbass.`, hot: true },
        { ko: `${d.ko}도 못 버티면 진짜 답 없다, 씨발.`, en: `If you can't last ${d.en} you're fucking hopeless.`, hot: true },
      ];
    case 'focusSlack':
      return [
        { ko: '집중한다며.', en: 'Thought you were focusing.' },
        { ko: '또 딴짓하냐.', en: 'Slacking off again?' },
        { ko: '그럴 시간에 한 줄이라도 써라.', en: 'Write one line in that time.' },
        { ko: '타이머는 가는데 손은 안 가네.', en: "The timer is running. Your hands aren't." },
        { ko: '집중한다며, 새끼야. 손 어디 갔냐.', en: 'You said focus, dumbass. Where are your hands?', hot: true },
        { ko: '씨발, 타이머 켜 놓고 멍 때리냐.', en: 'Fuck, you start a timer and then zone out?', hot: true },
      ];
    case 'focusDone':
      return [
        { ko: '끝. 웬일로 버텼네. 5분 쉬어라.', en: 'Time. You actually lasted. Take five.' },
        { ko: '됐다. 물이나 마시고 와.', en: 'Done. Go drink some water.' },
        { ko: '끝났다. 존나 의외네, 끝까지 했냐.', en: 'Time. Fucking surprising, you made it.', hot: true },
        { ko: '버텼네. 한 번 했다고 까불지 마라, 새끼야.', en: "You lasted. Don't get cocky over one, dumbass.", hot: true },
      ];
    case 'focusQuit':
      return [
        { ko: `${d.ko} 하고 접냐. 그럴 줄 알았다.`, en: `Quitting after ${d.en}. Knew it.` },
        { ko: '벌써 끝내냐. 끈기가 그 정도냐.', en: "Done already? That's all your stamina?" },
        { ko: `${d.ko} 만에 때려치우냐, 씨발.`, en: `Giving up after ${d.en}. Fuck.`, hot: true },
      ];
    case 'mutter':
      return [
        { ko: '아 심심해.', en: "I'm bored." },
        { ko: '조용하네. 일하는 척은 잘해.', en: "Quiet. Good at looking busy, at least." },
        { ko: '하…', en: '*sigh*' },
        ...(c.night ? [{ ko: '이 시간에 왜 아직 있냐.', en: 'Why are you still here at this hour?' }] : []),
        { ko: '저 새끼 오늘도 논다.', en: 'That bastard is slacking again today.', hot: true as const },
        ...(c.night ? [{ ko: '야근한다고 일 잘하는 줄 아네, 씨발.', en: 'Thinks working late makes them good at it. Fuck.', hot: true as const }] : []),
      ];
    case 'shush':
      return [
        { ko: '한 시간이다. 그 뒤엔 다시 본다.', en: "One hour. Then I'm watching again." },
        { ko: '조용히 해 달라고? 한 시간만이다.', en: 'Want me quiet? One hour. No more.' },
        { ko: '닥치라고? 한 시간만이다, 새끼야.', en: 'Shut up, you say? One hour, dumbass.', hot: true },
      ];
    case 'watch':
      return [
        { ko: '거길 보라고? 알았다. 다 본다.', en: 'Watch that one? Fine. I see everything.' },
        { ko: '이제 거기 커밋도 센다.', en: "I'm counting your commits there now." },
        { ko: '거기도 보라고? 볼 게 있긴 하냐, 씨발.', en: 'That one too? Is there even anything to fucking see?', hot: true },
      ];
  }
}

/** the lines Kang may pick from at this level, in the current language */
export const linesFor = (kind: Kind, c: LineCtx, spice: Spice): string[] =>
  pool(kind, c)
    .filter((l) => spice === 'spicy' || !l.hot)
    .map(tr);
