import { runLocalChecks } from './local-check.ts';
import { ShellSession } from './shell/session.ts';
import type { Engine } from './types.ts';

/** Setup lines are commands that already ran before the learner arrived. */
export function openShell(setup: string): ShellSession {
  const session = new ShellSession();
  for (const line of setup.split('\n')) session.execute(line);
  session.history = [];
  return session;
}

export const checkShell = (session: ShellSession, check: string) => runLocalChecks(check, session.facts());

export const shell: Engine = async ({ code, setup, check, onLog }) => {
  const session = openShell(setup);
  for (const line of code.split('\n')) {
    const output = session.execute(line);
    if (output) onLog?.({ level: session.failed ? 'error' : 'log', text: output });
  }
  return { tests: check ? checkShell(session, check) : [] };
};
