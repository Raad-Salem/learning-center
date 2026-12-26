import type { EngineId } from '../content/types.ts';
import type { Engine } from './types.ts';

interface EngineInfo {
  label: string;
  /** Language id for the editor and highlighting. */
  lang: string;
  /** Whether the result is a page to look at rather than text output. */
  visual: boolean;
  load: () => Promise<Engine>;
}

export const engines: Record<EngineId, EngineInfo> = {
  html: { label: 'HTML', lang: 'html', visual: true, load: async () => (await import('./html.ts')).html },
  js: { label: 'JavaScript', lang: 'js', visual: false, load: async () => (await import('./javascript.ts')).javascript },
  ts: { label: 'TypeScript', lang: 'ts', visual: false, load: async () => (await import('./typescript.ts')).typescript },
  react: { label: 'React', lang: 'tsx', visual: true, load: async () => (await import('./react.ts')).react },
  native: { label: 'React Native', lang: 'tsx', visual: true, load: async () => (await import('./react.ts')).native },
  python: { label: 'Python', lang: 'python', visual: false, load: async () => (await import('./python.ts')).python },
  sql: { label: 'PostgreSQL', lang: 'sql', visual: false, load: async () => (await import('./sql.ts')).sql },
  xml: { label: 'XML', lang: 'xml', visual: false, load: async () => (await import('./xml.ts')).xml },
  shell: { label: 'Terminal', lang: 'text', visual: false, load: async () => (await import('./shell.ts')).shell },
  ios: { label: 'Cisco IOS', lang: 'text', visual: false, load: async () => (await import('./ios.ts')).ios },
};
