import { IosSession } from './ios-device.ts';
import { runLocalChecks } from './local-check.ts';
import type { Engine } from './types.ts';

/** The first setup line names the device: "router" or "switch". The rest are commands already applied to it. */
export function openSession(setup: string): IosSession {
  const [kind, ...commands] = setup.split('\n').map((line) => line.trim()).filter(Boolean);
  const session = new IosSession(kind === 'switch' ? 'switch' : 'router');
  for (const command of commands) session.execute(command);
  return session;
}

export function checkSession(session: IosSession, check: string) {
  const port = (name: string) => {
    const found = session.device.interfaces[name];
    if (!found) throw new Error(`المنفذ ${name} غير معرّف بعد`);
    return found;
  };
  return runLocalChecks(check, { device: session.device, port });
}

export const ios: Engine = async ({ code, setup, check, onLog }) => {
  const session = openSession(setup);
  for (const line of code.split('\n')) {
    const output = session.execute(line);
    if (output) onLog?.({ level: output.startsWith('% ') ? 'error' : 'log', text: output });
  }
  return { tests: checkSession(session, check) };
};
