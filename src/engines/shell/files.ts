import type { Repo } from './git.ts';

export const HOME = '/home/you';

export const parentOf = (path: string) => path.slice(0, path.lastIndexOf('/')) || '/';
export const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);
export const join = (dir: string, name: string) => (dir === '/' ? `/${name}` : `${dir}/${name}`);

/** A pretend disk that lives in memory. Nothing here can reach the learner's real files. */
export class Files {
  readonly dirs = new Set(['/', '/home', HOME]);
  readonly texts = new Map<string, string>();
  /** Repositories by the path of their .git folder, so moving or deleting that folder moves or deletes the repository. */
  readonly repos = new Map<string, Repo>();

  resolve(cwd: string, path: string): string {
    const full = path === '~' || path.startsWith('~/') ? HOME + path.slice(1) : path.startsWith('/') ? path : `${cwd}/${path}`;
    const parts: string[] = [];
    for (const part of full.split('/')) {
      if (part === '..') parts.pop();
      else if (part && part !== '.') parts.push(part);
    }
    return `/${parts.join('/')}`;
  }

  isDir = (path: string) => this.dirs.has(path);
  isFile = (path: string) => this.texts.has(path);
  exists = (path: string) => this.isDir(path) || this.isFile(path);

  children(dir: string): string[] {
    return [...this.dirs, ...this.texts.keys()].filter((path) => path !== '/' && parentOf(path) === dir).map(nameOf).sort((a, b) => a.localeCompare(b, 'en'));
  }

  /** Every file below a folder, outside any .git. */
  under(dir: string): string[] {
    const start = dir === '/' ? '/' : `${dir}/`;
    return [...this.texts.keys()].filter((path) => path.startsWith(start)).sort();
  }

  mkdir(path: string) {
    for (let at = path; !this.dirs.has(at); at = parentOf(at)) this.dirs.add(at);
  }

  write(path: string, text: string) {
    this.mkdir(parentOf(path));
    this.texts.set(path, text);
  }

  remove(path: string) {
    const inside = (p: string) => p === path || p.startsWith(`${path}/`);
    for (const p of this.dirs) if (inside(p)) this.dirs.delete(p);
    for (const p of this.texts.keys()) if (inside(p)) this.texts.delete(p);
    for (const p of this.repos.keys()) if (inside(p)) this.repos.delete(p);
  }

  copy(from: string, to: string) {
    const moved = (p: string) => (p === from ? to : p.startsWith(`${from}/`) ? to + p.slice(from.length) : undefined);
    for (const p of [...this.dirs]) if (moved(p)) this.dirs.add(moved(p)!);
    for (const [p, text] of [...this.texts]) if (moved(p)) this.texts.set(moved(p)!, text);
    for (const [p, repo] of [...this.repos]) if (moved(p)) this.repos.set(moved(p)!, repo.copy());
  }

  move(from: string, to: string) {
    if (this.isFile(to)) this.texts.delete(to);
    this.copy(from, to);
    this.remove(from);
  }
}
