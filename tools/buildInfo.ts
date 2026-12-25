import { execFileSync } from 'node:child_process';

/** For example "Build 12 (a1b65b7), 25.12.2026, 23:15 Uhr"; a plus marks uncommitted changes. */
export function formatBuild(number: string, commit: string, changed: boolean, time: Date): string {
  const options = { timeZone: 'Europe/Berlin' } as const;
  const date = time.toLocaleDateString('de-DE', { ...options, day: '2-digit', month: '2-digit', year: 'numeric' });
  const clock = time.toLocaleTimeString('de-DE', { ...options, hour: '2-digit', minute: '2-digit' });
  return `Build ${number} (${commit}${changed ? '+' : ''}), ${date}, ${clock} Uhr`;
}

export function readBuildInfo(): string {
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  try {
    // Untracked files do not count: they are not part of the build.
    const changed = git('status', '--porcelain', '--untracked-files=no') !== '';
    return formatBuild(git('rev-list', '--count', 'HEAD'), git('rev-parse', '--short', 'HEAD'), changed, new Date());
  } catch {
    return formatBuild('?', 'ohne Git', false, new Date());
  }
}
