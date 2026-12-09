// Today's to-do list. Plain functions over an array; the main process stores it.

export interface Todo {
  id: number;
  text: string;
  done: boolean;
  /** day number (rules.ts dayNumber) it was finished on */
  doneDay?: number;
}

export const MAX_TEXT = 80;
export const MAX_TODOS = 50;

/** one line, trimmed and clipped */
export const cleanText = (raw: string): string => raw.replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);

/** the list with one more item; unchanged when the text is empty or the list is full */
export function addTodo(list: Todo[], raw: string, id: number): Todo[] {
  const text = cleanText(raw);
  if (!text || list.length >= MAX_TODOS) return list;
  return [...list, { id, text, done: false }];
}

export const toggleTodo = (list: Todo[], id: number, today: number): Todo[] =>
  list.map((t) => (t.id !== id ? t : t.done ? { id: t.id, text: t.text, done: false } : { ...t, done: true, doneDay: today }));

export const removeTodo = (list: Todo[], id: number): Todo[] => list.filter((t) => t.id !== id);

/** a new day: what was finished before today goes, what is still open stays */
export const rollOver = (list: Todo[], today: number): Todo[] => list.filter((t) => !t.done || t.doneDay === today);

export const openTodos = (list: Todo[]): string[] => list.filter((t) => !t.done).map((t) => t.text);
