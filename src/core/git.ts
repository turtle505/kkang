// Reading what `git log` printed. Running git is the main process's job (main/signals.ts).

export interface Commit {
  /** commit time, ms */
  at: number;
  subject: string;
}

/** the format main/signals.ts asks for: commit time in seconds, a tab, the subject */
export const LOG_FORMAT = '%ct%x09%s';

/** the first line of `git log --format=LOG_FORMAT` output, or null when there is no commit in it */
export function parseLog(out: string): Commit | null {
  const line = out.split('\n').find((l) => l.trim());
  if (!line) return null;
  const tab = line.indexOf('\t');
  const secs = Number(tab < 0 ? line : line.slice(0, tab));
  if (!Number.isFinite(secs) || secs <= 0) return null;
  return { at: secs * 1000, subject: tab < 0 ? '' : line.slice(tab + 1).trim() };
}

const LAZY = /^(fix(es|ed)?|wip|update[sd]?|test(s|ing)?|te?mp|asdf+|commit|changes?|stuff|minor|misc|edit|save|수정|임시|테스트|저장|ㅇㅇ|[.\-_]+)$/i;

/** a commit message that says nothing: empty, a stock word, or shorter than a real sentence could be */
export const isLazySubject = (subject: string): boolean => {
  const s = subject.trim();
  return s.length < 6 || LAZY.test(s);
};
