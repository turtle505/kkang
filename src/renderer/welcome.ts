// First run: say what this is, and let the user pick the language and how rough it gets. Nothing is chosen for
// them: Kang does not start until a level button is pressed, and closing the window quits.
import type { KkangApi } from '../api.ts';
import { isLang, setLang, tr, type Lang } from '../core/i18n.ts';

declare global {
  interface Window {
    kkang: KkangApi;
  }
}

const el = (id: string) => document.getElementById(id) as HTMLElement;
const asked = new URLSearchParams(location.search).get('lang');
let lang: Lang = isLang(asked) ? asked : 'en';

function render() {
  setLang(lang);
  document.documentElement.lang = lang;
  for (const b of document.querySelectorAll<HTMLElement>('#langs button')) b.classList.toggle('on', b.dataset.lang === lang);
  el('title').textContent = tr({ ko: '깡은 일하라고 구박하는 프로그램입니다', en: 'Kang is here to nag you into working' });
  el('what').textContent = tr({
    ko: '화면에 떠서 커밋, 자리 비움, 할 일, 집중 타이머를 보고 반말로 비꼽니다. 매운맛은 욕을 합니다.',
    en: 'He floats on your screen, watches your commits, absences, to-dos and focus timer, and mocks you for them. Spicy swears at you.',
  });
  el('note').textContent = tr({
    ko: '본인이 켜서 본인이 듣는 풍자 도구입니다. 수위와 언어는 메뉴바에서 언제든 바꿀 수 있습니다.',
    en: 'This is satire you switch on for yourself. You can change the level and the language from the menu bar at any time.',
  });
  el('spicy').textContent = tr({ ko: '매운맛', en: 'Spicy' });
  el('mild').textContent = tr({ ko: '순한맛 (욕 없이)', en: 'Mild (no swearing)' });
}

for (const b of document.querySelectorAll<HTMLElement>('#langs button'))
  b.addEventListener('click', () => {
    if (isLang(b.dataset.lang)) lang = b.dataset.lang;
    render();
  });
for (const b of document.querySelectorAll<HTMLElement>('#levels button'))
  b.addEventListener('click', () => window.kkang.welcomePick(b.dataset.spice === 'mild' ? 'mild' : 'spicy', lang));

render();
