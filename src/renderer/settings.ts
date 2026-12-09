import type { SettingsView } from '../api.ts';
import { setLang, tr } from '../core/i18n.ts';

const api = window.kkang;
const speech = document.querySelector<HTMLInputElement>('#speechOnly')!;
const more = document.querySelector<HTMLButtonElement>('#menu')!;
speech.onchange = () => api.changeSetting({ key: 'speechOnly', value: speech.checked });
more.onclick = () => api.openMenu();

function choice<K extends 'size' | 'spice' | 'lang'>(key: K, values: readonly SettingsView[K][], change: (value: SettingsView[K]) => void) {
  const select = document.querySelector<HTMLSelectElement>('#' + key)!;
  select.onchange = () => change(values[select.selectedIndex]);
  return (value: SettingsView[K], labels: string[], disabled = false) => {
    select.replaceChildren(...values.map((v, i) => new Option(labels[i], v, false, v === value)));
    select.disabled = disabled;
  };
}
const size = choice('size', ['small', 'medium', 'large'], value => api.changeSetting({ key: 'size', value }));
const spice = choice('spice', ['mild', 'spicy'], value => api.changeSetting({ key: 'spice', value }));
const language = choice('lang', ['ko', 'en'], value => api.changeSetting({ key: 'lang', value }));

function render(view: SettingsView) {
  setLang(view.lang);
  document.documentElement.lang = view.lang;
  document.title = tr({ ko: '깡 설정', en: 'Kkang Settings' });
  document.querySelector('#display-label')!.textContent = tr({ ko: '대사만 표시', en: 'Speech only' });
  document.querySelector('#size-label')!.textContent = tr({ ko: '캐릭터 크기', en: 'Character size' });
  document.querySelector('#spice-label')!.textContent = tr({ ko: '잔소리 수위', en: 'Heat' });
  document.querySelector('#lang-label')!.textContent = tr({ ko: '언어', en: 'Language' });
  more.textContent = tr({ ko: '전체 메뉴…', en: 'Full menu…' });
  speech.checked = view.speechOnly;
  size(view.size, [tr({ ko: '작게', en: 'Small' }), tr({ ko: '보통', en: 'Medium' }), tr({ ko: '크게', en: 'Large' })], view.speechOnly);
  spice(view.spice, [tr({ ko: '순한맛', en: 'Mild' }), tr({ ko: '매운맛', en: 'Spicy' })]);
  language(view.lang, ['한국어', 'English']);
}

api.onSettings(render);
void api.settingsGet().then(render);
