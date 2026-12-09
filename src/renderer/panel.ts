// The to-do window. The list lives in the main process; this page shows it and sends what the user did.
import type { KkangApi, PanelView } from '../api.ts';
import { setLang, tr } from '../core/i18n.ts';

declare global {
  interface Window {
    kkang: KkangApi;
  }
}

const api = window.kkang;
const form = document.getElementById('add') as HTMLFormElement;
const text = document.getElementById('text') as HTMLInputElement;
const addBtn = document.getElementById('add-btn') as HTMLButtonElement;
const list = document.getElementById('list') as HTMLUListElement;
const empty = document.getElementById('empty') as HTMLElement;

function render(view: PanelView) {
  setLang(view.lang);
  document.documentElement.lang = view.lang;
  text.placeholder = tr({ ko: '오늘 할 일', en: 'Something to do today' });
  addBtn.textContent = tr({ ko: '추가', en: 'Add' });
  empty.textContent = tr({ ko: '적어 둔 게 없다. 할 일이 없을 리가.', en: 'Nothing written down. As if you had nothing to do.' });
  empty.hidden = view.todos.length > 0;

  // open items first, each group in the order it was added; what the user typed goes in as text, never as HTML
  const rows = [...view.todos].sort((a, b) => Number(a.done) - Number(b.done) || a.id - b.id);
  list.replaceChildren(
    ...rows.map((todo) => {
      const li = document.createElement('li');
      li.className = todo.done ? 'done' : '';
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = todo.done;
      box.addEventListener('change', () => api.panelOp({ t: 'toggle', id: todo.id }));
      const span = document.createElement('span');
      span.textContent = todo.text;
      label.append(box, span);
      const rm = document.createElement('button');
      rm.className = 'rm';
      rm.type = 'button';
      rm.textContent = '×';
      rm.title = tr({ ko: '지우기', en: 'Delete' });
      rm.addEventListener('click', () => api.panelOp({ t: 'remove', id: todo.id }));
      li.append(label, rm);
      return li;
    }),
  );
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!text.value.trim()) return;
  api.panelOp({ t: 'add', text: text.value });
  text.value = '';
});

api.onPanel(render);
void api.panelGet().then(render);
