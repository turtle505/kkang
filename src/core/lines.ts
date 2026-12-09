// Everything Kang says. Whole sentences per language (Korean particles don't swap word for word), picked at use
// time so a language switch takes effect on the next line. A line marked `hot` has profanity and is left out at
// the mild level. He mocks what you did or didn't do: nothing here goes after looks, family or any group of
// people, and nothing threatens anyone (test/core.test.ts checks the word lists).
//
// A line is remembered by its place in its pool (so it is not said again too soon), which is why lines that
// appear only in some situations come last: the ones before them keep their place.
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
        { ko: '또 왔냐. 어제 하던 건 끝냈고?', en: "Back again. Did you finish yesterday's thing?" },
        { ko: '앉았으면 시작해라. 준비 운동은 됐다.', en: "You're sitting down, so start. Enough warming up." },
        { ko: '왔냐, 새끼야. 오늘은 또 뭘 말아먹을 거냐.', en: "You're here, dumbass. What are you ruining today?", hot: true },
        { ko: '씨발, 오늘도 니 일하는 꼴을 봐야 되냐.', en: 'Fuck, I have to watch you work again today?', hot: true },
        { ko: '오늘은 몇 시간 만에 딴짓할지 보자, 새끼야.', en: "Let's see how long before you slack off today, dumbass.", hot: true },
        { ko: '좋은 아침이다. 정신은 아직 출근 전인가 보네.', en: 'Good morning. Your brain has not clocked in yet.' },
        { ko: '오늘 할 일은 오늘의 너한테 맡겨라. 어제의 너는 망했으니까.', en: "Leave today's work to today's you. Yesterday's you blew it." },
        { ko: '출근은 했네. 이제 영혼도 로그인시켜라.', en: 'You showed up. Now log your soul in too.' },
        { ko: `켰냐, 새끼야. 오늘도 준비만 하다 끝낼 거냐.`, en: `Started me, dumbass? Another day of just getting ready?`, hot: true },
        { ko: `씨발, 의욕은 로딩 화면에서 두고 왔냐.`, en: `Fuck, did you leave your motivation on the loading screen?`, hot: true },
        { ko: `오늘은 바쁜 척 말고 바쁘게 좀 해라, 새끼야.`, en: `Try being busy instead of acting busy today, dumbass.`, hot: true },
        { ko: `씨발, 출근 도장으로 작업물 대신할 생각은 접어라.`, en: `Fuck, clocking in does not count as a deliverable.`, hot: true },
        { ko: `왔냐. 새끼야, 오늘의 계획에 실행도 좀 넣어라.`, en: `You are here. Put some execution in that plan, dumbass.`, hot: true },
      ];
    case 'greet':
      return c.night
        ? [
            { ko: '이 시간까지 남아서 한 게 그거냐, 멍청아?', en: "You stayed this late and that's all you did, genius?" },
            { ko: '집에 안 가냐? 갈 데도 없냐.', en: 'Not going home? Nowhere to go?' },
            { ko: '낮에 놀다가 이제 와서 바쁜 척하냐?', en: 'Goofed off all day and now you act busy?' },
            { ko: '이 시간에 날 누르는 걸 보니 진도는 안 나갔구만.', en: 'Poking me at this hour. So no progress, then.' },
            { ko: '밤새면 내일의 니가 갚는다.', en: "Stay up all night and tomorrow's you pays for it." },
            { ko: '아직도 있냐. 불 끄고 가라.', en: 'Still here? Turn off the lights and go.' },
            { ko: '집에 안 가냐? 갈 데도 없냐, 새끼야.', en: 'Not going home? Nowhere to go, dumbass?', hot: true },
            { ko: '야근한다고 일 잘하는 줄 아네, 씨발.', en: 'Thinks working late makes them good at it. Fuck.', hot: true },
            { ko: '낮에 처놀다가 이제 와서 바쁜 척하냐?', en: 'Screwed around all damn day and now you act busy?', hot: true },
            { ko: '밤에 한다고 낮에 못 한 게 되냐, 새끼야.', en: "Think the night fixes what you didn't do all day, dumbass?", hot: true },
            { ko: '이제 와서 집중력이 생겼냐. 야간 할증 붙는다.', en: 'Focus finally showed up? There is an overnight fee.' },
          ]
        : [
            { ko: '하… 또 왔네.', en: 'Ugh. You again.' },
            { ko: '뭘 봐. 할 일 없냐?', en: 'What are you looking at? Nothing to do?' },
            { ko: '나 누를 시간에 일을 해라.', en: 'Use the time you spend poking me to work.' },
            { ko: '에휴. 오늘은 또 뭘 미뤘냐.', en: '*sigh* What did you put off today?' },
            { ko: '왜. 뭐. 할 말 있냐.', en: 'What. What is it. Got something to say?' },
            { ko: '나 보지 말고 화면 봐라.', en: 'Look at your screen, not at me.' },
            { ko: '심심하면 일을 해라. 신기하게 시간이 잘 간다.', en: 'Bored? Try working. Time flies, weirdly.' },
            { ko: '또 뭐. 칭찬이라도 해 줄 줄 알았냐.', en: 'What now? Expecting a compliment?' },
            { ko: '하… 한심한 새끼 또 왔네.', en: 'Ugh. The pathetic bastard is back.', hot: true },
            { ko: '뭘 봐 새끼야, 할 일 없냐?', en: 'What are you looking at, dumbass? Nothing to do?', hot: true },
            { ko: '또 징징대러 왔냐? 존나 지겹다 진짜.', en: "Here to whine again? I'm so fucking tired of you.", hot: true },
            { ko: '니가 그러니까 일이 안 끝나는 거야, 새끼야.', en: 'This is exactly why you never finish anything, dumbass.', hot: true },
            { ko: '한 줄도 안 쓴 새끼가 나는 왜 눌러.', en: "Not one line written and you're poking me, you bastard?", hot: true },
            { ko: '에휴, 그 대가리로 여기까지는 어떻게 왔냐.', en: 'How the hell did you get this far with that brain?', hot: true },
            { ko: '변명 들어 줄 시간 없다, 꺼져.', en: 'No time for your excuses. Piss off.', hot: true },
            { ko: '오늘은 또 뭘 말아먹었냐, 씨발.', en: 'So what did you fuck up today?', hot: true },
            { ko: '누를 힘은 남아도네, 씨발.', en: 'Plenty of fucking energy for poking me, I see.', hot: true },
            { ko: '일은 안 하고 나랑 놀자고? 꺼져.', en: 'Skip work and hang out with me? Piss off.', hot: true },
            { ko: '화면 보호기처럼 나만 쳐다보네. 커서는 움직여라.', en: 'You stare at me like a screensaver. Move the cursor.' },
            { ko: '또 왔냐. 이번엔 용건이 있길 바란다.', en: 'You again. I hope you brought a reason this time.' },
          ];
    case 'poke':
      return [
        { ko: '그만 눌러.', en: 'Stop poking me.' },
        { ko: '누르는 게 일이냐.', en: 'Is poking me your job now?' },
        { ko: '한 번만 더 눌러 봐라.', en: 'Poke me one more time. Go on.' },
        { ko: '아, 왜.', en: 'Ugh, what.' },
        { ko: '내가 버튼이냐.', en: 'Do I look like a button?' },
        { ko: '손가락이 심심하면 키보드를 쳐라.', en: "If your finger's bored, hit the keyboard." },
        { ko: '그만 눌러, 씨발.', en: 'Stop fucking poking me.', hot: true },
        { ko: '할 일 없냐, 새끼야. 꺼져.', en: 'Nothing to do, dumbass? Piss off.', hot: true },
        { ko: '작작 눌러라, 존나 귀찮게.', en: 'Quit poking. So fucking annoying.', hot: true },
        { ko: '이 정도면 클릭 테스트는 통과했다. 이제 작업 테스트 해라.', en: 'You passed the click test. Now try the actual work test.' },
        { ko: '나한테 입력 넣지 말고 작업물에 입력 넣어라.', en: 'Send input to your work, not to me.' },
        { ko: `씨발, 나 누른 횟수로 진도 나갔으면 벌써 출시했다.`, en: `If pokes counted as progress, you would have fucking shipped.`, hot: true },
        { ko: `내 픽셀 닳겠다, 새끼야. 키보드도 좀 닳게 해라.`, en: `You are wearing out my pixels, dumbass. Try the keyboard.`, hot: true },
        { ko: `그 클릭에 월급 나오냐, 씨발. 작업창으로 가.`, en: `Does that click fucking pay? Get back to your work.`, hot: true },
        { ko: `새끼야, 나한테는 자동 완성 기능 없다. 네가 해.`, en: `I do not autocomplete your work, dumbass. Do it yourself.`, hot: true },
        { ko: `씨발, 클릭 연타로 마감이 밀리면 나도 같이 눌러 주겠다.`, en: `If clicking delayed deadlines, I would fucking help you click.`, hot: true },
      ];
    case 'nocommit':
      return [
        { ko: `${d.ko}째 커밋이 없네. 오늘도 말아먹냐.`, en: `No commit in ${d.en}. Blowing it again today?` },
        { ko: `마지막 커밋이 ${d.ko} 전이다. 그동안 뭐 했냐.`, en: `Your last commit was ${d.en} ago. What have you been doing?` },
        { ko: `${d.ko} 동안 커밋 하나 없네. 화면만 본다고 일이 되냐.`, en: `${d.en} without a single commit. Staring at the screen isn't work.` },
        { ko: `${d.ko}째 조용하네. 커밋하는 법을 잊었냐.`, en: `Quiet for ${d.en}. Forgot how to commit?` },
        { ko: `${d.ko}. 그 시간이면 뭐라도 나왔어야지.`, en: `${d.en}. Something should have come out by now.` },
        { ko: `${d.ko}째 뭘 고민하냐. 일단 커밋부터 해라.`, en: `What have you been pondering for ${d.en}? Just commit something.` },
        { ko: `커밋 기록이 ${d.ko}째 멈춰 있다. 너도 멈췄냐.`, en: `Your commit log stopped ${d.en} ago. Did you stop too?` },
        { ko: `${d.ko} 동안 완벽한 커밋을 구상 중이냐.`, en: `Spending ${d.en} planning the perfect commit?` },
        { ko: `${d.ko}째 소식이 없네. 저장소가 외롭단다.`, en: `${d.en} of silence. Your repo is lonely.` },
        { ko: `${d.ko}째 커밋이 없다, 씨발. 손이 없냐.`, en: `${d.en} with no commit. Fuck. Lost your hands?`, hot: true },
        { ko: `${d.ko} 동안 뭘 처했길래 커밋이 하나도 없냐, 새끼야.`, en: `What the hell did you do for ${d.en} with zero commits, dumbass?`, hot: true },
        { ko: `커밋 안 한 지 ${d.ko} 됐다. 존나 느긋하네.`, en: `${d.en} since your last commit. Real fucking relaxed.`, hot: true },
        { ko: `${d.ko}째 손 놓고 있네. 일하는 척도 존나 성의 없다.`, en: `${d.en} doing nothing. You can't even fucking fake working.`, hot: true },
        { ko: `${d.ko}이면 커밋 열 개는 했겠다, 씨발.`, en: `In ${d.en} you could have made ten commits. Fuck.`, hot: true },
        { ko: `야, ${d.ko}째다. 키보드가 고장났냐, 새끼야.`, en: `Hey, it's been ${d.en}. Is your keyboard broken, dumbass?`, hot: true },
        { ko: `${d.ko}째 커밋이 없다. 초안이라도 저장소에 흔적을 남겨라.`, en: `No commit for ${d.en}. Leave some evidence in the repo, even a rough draft.` },
        { ko: `커밋이 ${d.ko}째 비었다. 생각은 했고, 이제 파일에도 써라.`, en: `No commit for ${d.en}. You had the thought; now put it in a file.` },
        // three hours and more
        ...((c.min ?? 0) >= 180
          ? [
              { ko: `${d.ko}째 커밋이 없다. 이쯤 되면 휴가 아니냐.`, en: `No commit in ${d.en}. At this point it's a vacation.` },
              { ko: `${d.ko}. 오늘은 그냥 구경하러 왔냐.`, en: `${d.en}. Did you just come to sightsee today?` },
              { ko: `${d.ko}째 커밋이 없어. 씨발, 오늘 일한 거 맞냐.`, en: `${d.en} without a commit. Fuck, did you even work today?`, hot: true as const },
            ]
          : []),
        { ko: `${d.ko}째 커밋이 없네. 씨발, 저장소랑 밀당하냐.`, en: `No commit for ${d.en}. Playing fucking hard to get with your repo?`, hot: true },
        { ko: `${d.ko} 동안 생각만 했냐. 씨발, 파일에도 좀 써라.`, en: `${d.en} of thinking? Put some of it in a fucking file.`, hot: true },
        { ko: `${d.ko}째 기록이 없다. 일했다는 증거 내놔, 새끼야.`, en: `No record for ${d.en}. Show evidence you worked, dumbass.`, hot: true },
        { ko: `${d.ko}째다. 씨발, 완벽주의라고 부르면 미룬 게 없어지냐.`, en: `${d.en}. Calling it perfectionism does not erase the fucking delay.`, hot: true },
        { ko: `${d.ko}째 커밋이 없다. 씨발, git도 널 까먹겠다.`, en: `No commit for ${d.en}. Fuck, even git is forgetting you.`, hot: true },
      ];
    case 'commit':
      return [
        { ko: '오, 커밋했네. 해가 서쪽에서 뜨겠다.', en: 'Oh, a commit. Pigs must be flying.' },
        { ko: '하나 했다고 쉬지 마라.', en: "One commit doesn't earn you a break." },
        { ko: '그래, 그렇게 하는 거다. 다음.', en: "Right, that's how it's done. Next." },
        { ko: '됐다. 계속해.', en: 'Fine. Keep going.' },
        { ko: '어, 진짜 했네.', en: 'Huh, you actually did it.' },
        { ko: '하나 올렸다고 박수 쳐 줄 줄 알았냐.', en: 'Expecting applause for one commit?' },
        { ko: '그래. 그 속도로만 가라.', en: 'Right. Just keep that pace.' },
        { ko: '커밋은 했네. 돌아가긴 하냐?', en: 'You committed. Does it even run?' },
        { ko: '드디어 하나 했냐. 존나 오래 걸리네.', en: 'Finally one commit. Took you fucking long enough.', hot: true },
        { ko: '커밋 하나에 생색내지 마라, 새끼야.', en: "Don't act proud over one commit, dumbass.", hot: true },
        { ko: '했네. 맨날 이렇게 하면 내가 욕할 일이 없잖아, 씨발.', en: "You did it. Do this every day and I wouldn't have to fucking yell.", hot: true },
        { ko: '기록이 하나 늘었다. 이제 그 기록에 설명도 붙여라.', en: 'The history has one more entry. Give it a useful explanation too.' },
        { ko: '오, 변화가 생겼네. 이걸로 다음 변화까지 이어 가라.', en: 'A change appeared. Carry it forward into the next one.' },
      ];
    case 'lazycommit':
      return [
        { ko: `"${s}"? 그게 커밋 메시지냐.`, en: `"${s}"? You call that a commit message?` },
        { ko: `커밋 메시지가 "${s}"? 석 달 뒤에 니가 운다.`, en: `A commit message that says "${s}"? You'll cry in three months.` },
        { ko: `"${s}". 성의가 넘친다, 아주.`, en: `"${s}". So much effort. Wow.` },
        { ko: `"${s}". 미래의 너한테 보내는 수수께끼냐.`, en: `"${s}". A riddle for future you?` },
        { ko: `"${s}"? 뭘 했는지는 너만 아는 거네.`, en: `"${s}"? So only you know what you did.` },
        { ko: `메시지에 "${s}"만 쓸 거면 쓰지를 마라.`, en: `If all you write is "${s}", don't bother.` },
        { ko: `"${s}"? 메시지 쓰는 게 그렇게 귀찮냐, 씨발.`, en: `"${s}"? Is writing a message that much fucking effort?`, hot: true },
        { ko: `커밋 메시지 꼬라지 봐라. "${s}".`, en: `Look at this shit commit message. "${s}".`, hot: true },
        { ko: `"${s}"? 새끼야, 한 문장이 그렇게 어렵냐.`, en: `"${s}"? One sentence too hard for you, dumbass?`, hot: true },
        { ko: `"${s}"? 씨발, 커밋 메시지도 묵비권 행사하냐.`, en: `"${s}"? Is your fucking commit message pleading the fifth?`, hot: true },
        { ko: `"${s}". 미래의 너한테 설명 떠넘겼네, 새끼야.`, en: `"${s}". Dumping the explanation on future you, dumbass.`, hot: true },
        { ko: `"${s}"? 씨발, 변경 사항이랑 숨바꼭질하냐.`, en: `"${s}"? Playing fucking hide-and-seek with the changes?`, hot: true },
        { ko: `"${s}". 새끼야, 비밀번호보다 해독이 어렵겠다.`, en: `"${s}". Harder to crack than a password, dumbass.`, hot: true },
        { ko: `"${s}"? 씨발, diff가 네 대신 말하게 하지 마라.`, en: `"${s}"? Do not make the diff do your fucking talking.`, hot: true },
      ];
    case 'back':
      return [
        { ko: `${d.ko} 만에 왔네. 어디 갔다 왔냐.`, en: `Back after ${d.en}. Where were you?` },
        { ko: `${d.ko} 자리 비웠다. 화장실에서 살았냐.`, en: `Gone for ${d.en}. Did you move into the bathroom?` },
        { ko: `어, 살아 있었네. ${d.ko} 동안 안 보이더니.`, en: `Oh, you're alive. Didn't see you for ${d.en}.` },
        { ko: `쉬는 건 잘하네. ${d.ko}씩이나.`, en: `You're good at breaks, at least. ${d.en} of it.` },
        { ko: `${d.ko}. 커피를 재배해서 왔냐.`, en: `${d.en}. Did you grow the coffee yourself?` },
        { ko: `${d.ko} 만이네. 일은 그대로 있다, 걱정 마라.`, en: `${d.en} later. Don't worry, the work is still here.` },
        { ko: `왔냐. ${d.ko} 동안 내가 대신 해 놨을 줄 알았냐.`, en: `You're back. Thought I'd do it for you in those ${d.en}?` },
        { ko: `${d.ko} 쉬었으면 이제 할 만하겠네.`, en: `After a break of ${d.en} you must be ready now.` },
        { ko: `${d.ko}. 잠깐이라더니.`, en: `${d.en}. "Just a minute," you said.` },
        { ko: `${d.ko} 동안 어디서 처놀다 왔냐.`, en: `Where the hell were you screwing around for ${d.en}?`, hot: true },
        { ko: `${d.ko} 만에 기어들어 오네, 새끼가.`, en: `Crawling back after ${d.en}, you bastard.`, hot: true },
        { ko: `${d.ko} 만에 오냐, 씨발. 퇴근한 줄 알았다.`, en: `Back after ${d.en}? Fuck, I thought you'd gone home.`, hot: true },
        { ko: `${d.ko} 동안 놀다 왔으면 이제 존나 열심히 해라.`, en: `You've had ${d.en} off. Now work your fucking ass off.`, hot: true },
        { ko: `어디 갔다 이제 오냐, 새끼야. ${d.ko}이다.`, en: `Where have you been, dumbass? That was ${d.en}.`, hot: true },
        { ko: `돌아왔네. 자리를 비운 동안 할 일은 아주 성실하게 기다렸다.`, en: `You're back. Your work waited very faithfully while you were gone.` },
        { ko: `${d.ko} 쉬었으면 복귀 보고는 생략하고 바로 시작해라.`, en: `After ${d.en} away, skip the return report and get started.` },
        { ko: `${d.ko} 만에 왔냐. 씨발, 휴식에 후속편까지 찍었네.`, en: `Back after ${d.en}? Fuck, your break got a sequel.`, hot: true },
        { ko: `${d.ko} 비웠네. 복귀 기념으로 또 쉬지는 마라, 새끼야.`, en: `Gone for ${d.en}. Do not celebrate with another break, dumbass.`, hot: true },
        { ko: `${d.ko} 만이네. 씨발, 일은 도망도 못 가고 기다렸다.`, en: `${d.en} later. Fuck, the work could not even escape you.`, hot: true },
        { ko: `${d.ko}. 잠깐 쉰다는 말에 존나 많은 걸 담았네.`, en: `${d.en}. You packed a fucking lot into a little break.`, hot: true },
        { ko: `${d.ko} 쉬었으면 바로 해라. 재시작 예열은 됐다, 새끼야.`, en: `After ${d.en} off, just start. Enough warming up again, dumbass.`, hot: true },
      ];
    case 'todo':
      return [
        { ko: `"${item}" 아직도 안 했냐.`, en: `Still haven't done "${item}"?` },
        { ko: `"${item}" 언제 할 건데. 내일? 모레?`, en: `When are you doing "${item}"? Tomorrow? Next week?` },
        { ko: `목록에 "${item}" 적어 놓고 구경만 하네.`, en: `Wrote "${item}" on the list and now you just look at it.` },
        { ko: `"${item}". 이름만 봐도 하기 싫지?`, en: `"${item}". Just reading it makes you tired, huh?` },
        { ko: `"${item}" 그거 5분이면 시작은 한다.`, en: `"${item}". Five minutes is enough to start.` },
        { ko: `"${item}", 저절로 될 줄 알았냐.`, en: `"${item}". Thought it would do itself?` },
        { ko: `아직 "${item}" 남았다. 잊은 척하지 마라.`, en: `"${item}" is still there. Don't pretend you forgot.` },
        { ko: `"${item}" 미룬다고 없어지냐.`, en: `Putting off "${item}" won't make it vanish.` },
        { ko: `"${item}" 안 하냐, 새끼야. 적기만 하면 끝이냐.`, en: `Not doing "${item}", dumbass? Writing it down isn't doing it.`, hot: true },
        { ko: `"${item}" 존나 오래 붙들고 있네.`, en: `You've been sitting on "${item}" for fucking ever.`, hot: true },
        { ko: `씨발, "${item}" 하나를 못 끝내냐.`, en: `Fuck, you can't even finish "${item}"?`, hot: true },
        { ko: `"${item}" 언제까지 처박아 둘 거냐, 새끼야.`, en: `How long will you leave "${item}" rotting, dumbass?`, hot: true },
        { ko: `"${item}". 씨발, 그게 그렇게 어렵냐.`, en: `"${item}". Fuck, is it that hard?`, hot: true },
        { ko: `"${item}" 하기 싫어서 존나 딴 거 하고 있지.`, en: `You're doing fucking anything except "${item}", aren't you.`, hot: true },
        { ko: `"${item}"은 목록에서 자라는 작물이 아니다. 손대라.`, en: `"${item}" is not a crop that grows on a list. Get to it.` },
        { ko: `"${item}"의 첫 단계만 정해라. 나머지는 그다음 네가 알아서 해.`, en: `Choose the first step for "${item}". Let the next version of you handle the rest.` },
        // a long list
        ...(n >= 3
          ? [
              { ko: `${n}개 남았다. "${item}"부터 해라.`, en: `${n} left. Start with "${item}".` },
              { ko: `할 일이 ${n}개다. 적는 건 잘하네.`, en: `${n} to-dos. You're good at writing them down, at least.` },
              { ko: `${n}개나 쌓아 놓고 뭐 하냐, 씨발. "${item}"부터.`, en: `${n} piled up and you're doing what? Fuck. "${item}" first.`, hot: true as const },
            ]
          : []),
        { ko: `"${item}". 씨발, 제목 고친 걸 진도라고 우기지 마라.`, en: `"${item}". Renaming it is not fucking progress.`, hot: true },
        { ko: `"${item}". 미루는 정성 반만 써도 끝났다, 새끼야.`, en: `"${item}". Half that procrastination effort would finish it, dumbass.`, hot: true },
        { ko: `"${item}". 씨발, 체크박스가 장식품이냐.`, en: `"${item}". Is that checkbox a fucking decoration?`, hot: true },
        { ko: `"${item}". 계획은 됐고 첫 삽이나 떠라, 새끼야.`, en: `"${item}". Enough planning. Break some ground, dumbass.`, hot: true },
        { ko: `"${item}". 씨발, 목록 정렬한다고 일이 처리되냐.`, en: `"${item}". Sorting the list does not do the fucking work.`, hot: true },
      ];
    case 'todoLate':
      return [
        { ko: `해 다 졌는데 ${n}개 남았다.`, en: `The sun is down and you have ${n} left.` },
        { ko: `오늘 할 일 ${n}개 그대로다. 오늘이 몇 시간 남았는지는 아냐.`, en: `${n} still on today's list. Know how many hours today has left?` },
        { ko: `${n}개 남았다. 내일의 너한테 떠넘기게?`, en: `${n} left. Dumping them on tomorrow's you?` },
        { ko: `${n}개 남았는데 저녁이다. 계산이 되냐.`, en: `${n} left and it's evening. Do the math.` },
        { ko: `오늘 안에 ${n}개. 될 것 같냐.`, en: `${n} more today. Think that's happening?` },
        { ko: `${n}개 남았다. 야근 확정이네.`, en: `${n} left. Overtime it is.` },
        { ko: `저녁인데 ${n}개 남았다, 씨발. 하루 종일 뭐 했냐.`, en: `It's evening and ${n} left. Fuck. What did you do all day?`, hot: true },
        { ko: `${n}개 남기고 퇴근할 생각이냐, 새끼야.`, en: `Planning to leave with ${n} undone, dumbass?`, hot: true },
        { ko: `${n}개 남았다. 낮에 존나 놀았다는 증거지.`, en: `${n} left. Proof you fucked around all day.`, hot: true },
      ];
    case 'todoDone':
      return [
        { ko: `"${item}" 끝냈냐. 그래, 하나는 했네.`, en: `Finished "${item}"? Fine, that's one.` },
        { ko: '오, 줄 하나 그었네. 다음 거.', en: 'Oh, crossed one off. Next.' },
        { ko: '그거 하나 하는 데 그렇게 걸렸냐.', en: 'That one thing took you that long?' },
        { ko: `"${item}" 끝. 그렇게 하면 되는 거다.`, en: `"${item}" done. See, that's how.` },
        { ko: '하나 줄었네. 나머지도 그렇게.', en: 'One less. Do the rest the same way.' },
        { ko: '했네. 별거 아니었지?', en: "Done. Wasn't a big deal, was it?" },
        { ko: '하나 끝낸 거 가지고 좋아하지 마라, 새끼야.', en: "Don't get happy over finishing one, dumbass.", hot: true },
        { ko: '드디어. 존나 오래 걸렸다.', en: 'Finally. Took fucking forever.', hot: true },
        { ko: `"${item}" 끝냈네. 씨발, 진작 하지.`, en: `"${item}" done. Fuck, should've done it ages ago.`, hot: true },
      ];
    case 'allDone':
      return [
        { ko: '다 했냐? …뭐, 오늘은 봐준다.', en: "All done? …Fine, I'll let today slide." },
        { ko: '목록이 비었네. 내일은 더 적어라.', en: 'The list is empty. Write more tomorrow.' },
        { ko: '전부 끝냈다고? 다시 세어 봐라.', en: 'All of it? Count again.' },
        { ko: '오늘 건 다 했네. 가끔은 쓸 만하다.', en: "Today's all done. You're useful sometimes." },
        { ko: '다 끝냈네. 씨발, 할 수 있으면서 왜 맨날 그러냐.', en: 'All done. Fuck, so you can do it. Why are you always like that?', hot: true },
        { ko: '다 했네. 존나 드문 날이다.', en: 'All done. A fucking rare day.', hot: true },
      ];
    case 'focusStart':
      return [
        { ko: `${d.ko}이다. 딴짓하면 본다.`, en: `${d.en}. I'm watching.` },
        { ko: `그래, ${d.ko}만 사람답게 해 봐라.`, en: `Fine. Act like a functioning person for ${d.en}.` },
        { ko: `${d.ko}. 폰은 뒤집어 놔라.`, en: `${d.en}. Phone face down.` },
        { ko: `시작. ${d.ko} 동안 나도 안 건드린다.`, en: `Go. I won't bother you for ${d.en}.` },
        { ko: `${d.ko}. 그 사이에 딴짓하면 가만 안 둔다, 새끼야.`, en: `${d.en}. Slack off and you'll hear about it, dumbass.`, hot: true },
        { ko: `${d.ko}도 못 버티면 진짜 답 없다, 씨발.`, en: `If you can't last ${d.en} you're fucking hopeless.`, hot: true },
        { ko: `${d.ko}이다. 딴 탭 열면 다 본다, 씨발.`, en: `${d.en}. Open another tab and I'll fucking see it.`, hot: true },
      ];
    case 'focusSlack':
      return [
        { ko: '집중한다며.', en: 'Thought you were focusing.' },
        { ko: '또 딴짓하냐.', en: 'Slacking off again?' },
        { ko: '그럴 시간에 한 줄이라도 써라.', en: 'Write one line in that time.' },
        { ko: '타이머는 가는데 손은 안 가네.', en: "The timer is running. Your hands aren't." },
        { ko: '타이머가 너보다 열심히 일한다.', en: 'The timer is working harder than you.' },
        { ko: '멍 때리는 것도 집중이냐.', en: 'Is zoning out a kind of focus now?' },
        { ko: '손. 키보드. 지금.', en: 'Hands. Keyboard. Now.' },
        { ko: '집중한다며, 새끼야. 손 어디 갔냐.', en: 'You said focus, dumbass. Where are your hands?', hot: true },
        { ko: '씨발, 타이머 켜 놓고 멍 때리냐.', en: 'Fuck, you start a timer and then zone out?', hot: true },
        { ko: '어디 보냐, 새끼야. 화면은 앞에 있다.', en: "Where are you looking, dumbass? The screen's in front of you.", hot: true },
        { ko: `씨발, 타이머한테 일 외주 줬냐. 너도 해.`, en: `Did you fucking outsource the work to the timer? Join in.`, hot: true },
        { ko: `집중 켜고 딴짓하면 그냥 딴짓 시간 재는 새끼잖아.`, en: `Slacking with a focus timer? Now you are just timing your bullshit.`, hot: true },
        { ko: `씨발, 시간만 줄고 일은 그대로네. 이게 네 마술이냐.`, en: `Time disappears, work stays. Is that your fucking magic trick?`, hot: true },
        { ko: `집중은 안 하고 집중하는 분위기만 존나 잡네.`, en: `A whole fucking atmosphere of focus. None of the actual focus.`, hot: true },
        { ko: `씨발, 카운트다운은 발사 준비인데 넌 왜 착륙했냐.`, en: `A countdown means launch. Why the fuck have you already landed?`, hot: true },
      ];
    case 'focusDone':
      return [
        { ko: '끝. 웬일로 버텼네. 5분 쉬어라.', en: 'Time. You actually lasted. Take five.' },
        { ko: '됐다. 물이나 마시고 와.', en: 'Done. Go drink some water.' },
        { ko: '끝. 봐라, 되잖아.', en: 'Time. See? You can.' },
        { ko: '시간 됐다. 일어나서 좀 걸어라.', en: "Time's up. Get up and walk a bit." },
        { ko: '끝났다. 존나 의외네, 끝까지 했냐.', en: 'Time. Fucking surprising, you made it.', hot: true },
        { ko: '버텼네. 한 번 했다고 까불지 마라, 새끼야.', en: "You lasted. Don't get cocky over one, dumbass.", hot: true },
        { ko: '끝. 씨발, 맨날 이렇게만 해라.', en: 'Time. Fuck, just do this every day.', hot: true },
      ];
    case 'focusQuit':
      return [
        { ko: `${d.ko} 하고 접냐. 그럴 줄 알았다.`, en: `Quitting after ${d.en}. Knew it.` },
        { ko: '벌써 끝내냐. 끈기가 그 정도냐.', en: "Done already? That's all your stamina?" },
        { ko: `${d.ko}. 최고 기록이냐.`, en: `${d.en}. Is that your record?` },
        { ko: '타이머는 죄가 없다.', en: 'The timer did nothing wrong.' },
        { ko: `${d.ko} 만에 때려치우냐, 씨발.`, en: `Giving up after ${d.en}. Fuck.`, hot: true },
        { ko: `${d.ko} 하고 끝? 존나 짧다.`, en: `${d.en} and done? Fucking short.`, hot: true },
        { ko: `${d.ko} 하고 종료냐. 씨발, 집중 체험판 끝났냐.`, en: `Quitting after ${d.en}? Did your fucking focus trial expire?`, hot: true },
        { ko: `씨발, 시작 누른 손으로 바로 포기 누르네.`, en: `Fuck, the same hand that hit start went straight for quit.`, hot: true },
        { ko: `${d.ko}. 새끼야, 작업보다 종료 절차가 더 익숙하네.`, en: `${d.en}. You know quitting better than the work, dumbass.`, hot: true },
        { ko: `씨발, 타이머 켜고 끄는 게 오늘의 프로젝트였냐.`, en: `Was switching the timer on and off your fucking project today?`, hot: true },
        { ko: `${d.ko} 하고 접네. 새끼야, 예고편만 찍었냐.`, en: `Stopping after ${d.en}. Was that just the trailer, dumbass?`, hot: true },
      ];
    case 'mutter':
      return [
        { ko: '아 심심해.', en: "I'm bored." },
        { ko: '조용하네. 일하는 척은 잘해.', en: 'Quiet. Good at looking busy, at least.' },
        { ko: '하…', en: '*sigh*' },
        { ko: '오늘 날씨 좋던데. 넌 모르겠지.', en: "Nice weather today. Not that you'd know." },
        { ko: '쪼그려 앉으니까 편하네.', en: 'Squatting is comfortable, actually.' },
        { ko: '뭐 재밌는 일 없나.', en: 'Nothing fun going on?' },
        { ko: '조용하면 불안하다. 뭐 하고 있는 거냐.', en: 'Quiet makes me nervous. What are you up to?' },
        { ko: '배고프다.', en: "I'm hungry." },
        { ko: '저 화면에 뭐가 있길래 저렇게 보냐.', en: "What's on that screen that's so interesting?" },
        { ko: '저 새끼 오늘도 논다.', en: 'That bastard is slacking again today.', hot: true },
        { ko: '아 존나 심심해.', en: "I'm so fucking bored.", hot: true },
        { ko: '일하는 거 구경하는 것도 일이다, 씨발.', en: 'Watching you work is work too. Fuck.', hot: true },
        { ko: '커서만 바쁘네. 그 친구한테 일 다 맡겼냐?', en: 'The cursor is busy. Did you assign it all the work?' },
        { ko: '조용한 걸 보니 생각 중이거나 딴짓 중이거나. 투표는 딴짓이다.', en: 'So quiet. Thinking or distracted? My vote is distracted.' },
        // after six
        ...(c.night
          ? [
              { ko: '이 시간에 왜 아직 있냐.', en: 'Why are you still here at this hour?' },
              { ko: '밤공기 좋네. 넌 못 맡겠지만.', en: "Nice night air. Not that you'll get any." },
              { ko: '집에 가고 싶다. 니가 가야 나도 간다.', en: "I want to go home. I can't until you do." },
              { ko: '눈 감긴다.', en: 'My eyes are closing.' },
              { ko: '야근한다고 일 잘하는 줄 아네, 씨발.', en: 'Thinks working late makes them good at it. Fuck.', hot: true as const },
              { ko: '이 시간까지 붙잡혀 있네, 씨발.', en: 'Stuck here this late. Fuck.', hot: true as const },
            ]
          : []),
        { ko: `씨발, 바쁜 척도 오래 보니까 패턴이 보인다.`, en: `Fuck, watch someone pretend to work long enough and you see the pattern.`, hot: true },
        { ko: `일은 미루면서 퇴근은 칼같이 기다리네, 새끼야.`, en: `You delay the work but count every second until leaving, dumbass.`, hot: true },
        { ko: `씨발, 의자 사용 시간으로 평가했으면 벌써 승진했다.`, en: `If chair time earned promotions, you would be fucking management.`, hot: true },
        { ko: `씨발, 준비의 준비의 준비. 일은 언제 등장하냐.`, en: `Fucking preparing to prepare to prepare. When does work appear?`, hot: true },
        { ko: `새끼야, 마감 앞에서만 실행되는 코드냐.`, en: `Do you only execute when the deadline hits, dumbass?`, hot: true },
      ];
    case 'shush':
      return [
        { ko: '한 시간이다. 그 뒤엔 다시 본다.', en: "One hour. Then I'm watching again." },
        { ko: '조용히 해 달라고? 한 시간만이다.', en: 'Want me quiet? One hour. No more.' },
        { ko: '알았다. 한 시간 뒤에 보자.', en: 'Fine. See you in an hour.' },
        { ko: '조용히 있으면 일할 거냐? 두고 본다.', en: "If I'm quiet you'll work? We'll see." },
        { ko: '닥치라고? 한 시간만이다, 새끼야.', en: 'Shut up, you say? One hour, dumbass.', hot: true },
        { ko: '한 시간 동안 놀 생각이면 꿈 깨라, 씨발.', en: 'If you plan to slack for that hour, dream on. Fuck.', hot: true },
        { ko: `알았다, 씨발. 내 입 닫는 김에 네 딴짓도 닫아라.`, en: `Fine, fuck. While I shut my mouth, shut down your distractions.`, hot: true },
        { ko: `한 시간 준다, 새끼야. 조용해서 못 했다는 변명은 없다.`, en: `One hour, dumbass. Better not say it was too quiet to work.`, hot: true },
        { ko: `씨발, 알림 끄듯 할 일도 끌 수 있을 줄 알았냐.`, en: `Thought you could mute the fucking work like a notification?`, hot: true },
        { ko: `내 잔소리는 꺼도 마감은 켜져 있다, 새끼야.`, en: `My nagging is off. The deadline is still on, dumbass.`, hot: true },
        { ko: `씨발, 한 시간 뒤에 진도 대신 변명만 늘어 있지 마라.`, en: `Fuck, in an hour I want more progress, not more excuses.`, hot: true },
      ];
    case 'watch':
      return [
        { ko: '거길 보라고? 알았다. 다 본다.', en: 'Watch that one? Fine. I see everything.' },
        { ko: '이제 거기 커밋도 센다.', en: "I'm counting your commits there now." },
        { ko: '저장소 하나 더. 숨을 데가 줄었네.', en: 'One more repo. Fewer places to hide.' },
        { ko: '알았다. 거기 커밋 기록도 내 거다.', en: 'Got it. That commit log is mine now.' },
        { ko: '거기도 보라고? 볼 게 있긴 하냐, 씨발.', en: 'That one too? Is there even anything to fucking see?', hot: true },
        { ko: '거기도 본다. 텅 비었으면 존나 웃기겠다.', en: "Watching that too. It'll be fucking funny if it's empty.", hot: true },
      ];
  }
}

export interface Choice {
  /** the line's place in its pool: what it is remembered by */
  id: number;
  text: string;
}

/** the lines Kang may pick from at this level, in the current language */
export const choices = (kind: Kind, c: LineCtx, spice: Spice): Choice[] =>
  pool(kind, c)
    .map((l, id) => ({ id, l }))
    .filter(({ l }) => spice === 'spicy' || !l.hot)
    .map(({ id, l }) => ({ id, text: tr(l) }));

export const linesFor = (kind: Kind, c: LineCtx, spice: Spice): string[] => choices(kind, c, spice).map((x) => x.text);
