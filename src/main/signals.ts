// Asking git. Read-only commands on the folders the user picked; nothing leaves the machine.
import { execFile } from 'node:child_process';
import { LOG_FORMAT, parseLog, type Commit } from '../core/git.ts';

const git = (dir: string, args: string[]): Promise<string | null> =>
  new Promise((resolve) => execFile('git', ['-C', dir, ...args], { timeout: 5000 }, (err, out) => resolve(err ? null : out)));

/** the top folder of the repository `dir` is in, or null when it is not in one */
export const repoRoot = async (dir: string): Promise<string | null> => (await git(dir, ['rev-parse', '--show-toplevel']))?.trim() || null;

/** the newest commit on any local branch, by the repository's own author when one is configured */
export async function latestCommit(repo: string): Promise<Commit | null> {
  const email = (await git(repo, ['config', 'user.email']))?.trim();
  const out = await git(repo, ['log', '-1', '--branches', ...(email ? ['-F', `--author=${email}`] : []), `--format=${LOG_FORMAT}`]);
  return out ? parseLog(out) : null;
}
