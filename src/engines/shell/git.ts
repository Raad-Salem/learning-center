import { changes, hunks, merge3 } from './diff.ts';
import { type Files, join, nameOf, parentOf } from './files.ts';

type Tree = Map<string, string>;

export interface Commit {
  id: string;
  parents: string[];
  message: string;
  tree: Tree;
  author: string;
  date: Date;
}

export class Repo {
  readonly commits = new Map<string, Commit>();
  readonly branches = new Map<string, string>();
  readonly remotes = new Map<string, string>();
  /** What we last saw of each remote branch, for example "origin/main". */
  readonly tracking = new Map<string, string>();
  readonly upstream = new Map<string, string>();
  readonly conflicts = new Set<string>();
  readonly stash: { tree: Tree; index: Tree; base: string }[] = [];
  index: Tree = new Map();
  branch: string | undefined = 'main';
  /** Set only while no branch is checked out. */
  detached: string | undefined;
  merging: { id: string; label: string } | undefined;

  get head(): string | undefined {
    return this.branch ? this.branches.get(this.branch) : this.detached;
  }
  get headTree(): Tree {
    return this.head ? this.commits.get(this.head)!.tree : new Map();
  }
  moveHead(id: string) {
    if (this.branch) this.branches.set(this.branch, id);
    else this.detached = id;
  }
  copy(): Repo {
    return Object.assign(new Repo(), structuredClone({ ...this }));
  }
  /** Newest first. */
  history(from = this.head): Commit[] {
    const seen = new Map<string, Commit>();
    const queue = from ? [from] : [];
    for (let id = queue.shift(); id; id = queue.shift()) {
      if (seen.has(id)) continue;
      const commit = this.commits.get(id)!;
      seen.set(id, commit);
      queue.push(...commit.parents);
    }
    return [...seen.values()].sort((a, b) => +b.date - +a.date);
  }
}

export class GitError extends Error {
  readonly code: number;
  constructor(message: string, code = 1) {
    super(message);
    this.code = code;
  }
}
const fatal = (message: string) => new GitError(`fatal: ${message}`, 128);

/** Everything the commands need from the terminal they run in. */
export interface GitHost {
  files: Files;
  cwd: string;
  /** Pretend GitHub: repositories by address. */
  hub: Map<string, Repo>;
  settings: Map<string, string>;
}

let ticks = 0;
/** Commits made in the same millisecond still need an order. */
const now = () => new Date(Date.now() + ticks++);

function newId(seed: string): string {
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (const ch of `${seed}${ticks}`) {
    a = Math.imul(a ^ ch.codePointAt(0)!, 2654435761);
    b = Math.imul(b ^ ch.codePointAt(0)!, 1597334677);
  }
  let id = '';
  while (id.length < 40) {
    a = Math.imul(a ^ (a >>> 15), 2246822507) ^ b;
    b = Math.imul(b ^ (b >>> 13), 3266489909) ^ a;
    id += (a >>> 0).toString(16).padStart(8, '0');
  }
  return id;
}

const short = (id: string) => id.slice(0, 7);
const files = (n: number) => `${n} file${n === 1 ? '' : 's'} changed`;

function findRoot({ files: disk, cwd }: GitHost): string | undefined {
  for (let at = cwd; ; at = parentOf(at)) {
    if (disk.repos.has(join(at, '.git'))) return at;
    if (at === '/') return undefined;
  }
}

/** Reads one .gitignore line the way git does for the simple patterns lessons use. */
function ignores(pattern: string, path: string): boolean {
  const folder = pattern.endsWith('/');
  const body = pattern.replace(/\/$/, '').replace(/^\//, '');
  const anchored = pattern.replace(/\/$/, '').includes('/');
  const regex = new RegExp(`^${body.replace(/[.+^${}()|[\]\\]/g, '\\$&').replaceAll('**', '\0').replaceAll('*', '[^/]*').replaceAll('?', '[^/]').replaceAll('\0', '.*')}$`);
  const parts = path.split('/');
  return parts.some((part, i) => (i < parts.length - 1 || !folder) && regex.test(anchored ? parts.slice(0, i + 1).join('/') : part));
}

class Work {
  readonly host: GitHost;
  readonly root: string;
  readonly repo: Repo;
  constructor(host: GitHost) {
    const root = findRoot(host);
    if (root === undefined) throw fatal('not a git repository (or any of the parent directories): .git');
    this.host = host;
    this.root = root;
    this.repo = host.files.repos.get(join(root, '.git'))!;
  }
  relative = (path: string) => (path === this.root ? '' : path.slice(this.root === '/' ? 1 : this.root.length + 1));

  tree(): Tree {
    const { files: disk } = this.host;
    const nested = [...disk.repos.keys()].map(parentOf).filter((p) => p !== this.root && p.startsWith(`${this.root}/`));
    return new Map(disk.under(this.root).filter((p) => !nested.some((n) => p.startsWith(`${n}/`))).map((p) => [this.relative(p), disk.texts.get(p)!]));
  }

  ignored(path: string): boolean {
    const text = this.host.files.texts.get(join(this.root, '.gitignore')) ?? '';
    let out = false;
    for (const line of text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))) {
      if (line.startsWith('!')) out = ignores(line.slice(1), path) ? false : out;
      else if (ignores(line, path)) out = true;
    }
    return out;
  }

  status() {
    const { index, headTree, conflicts } = this.repo;
    const work = this.tree();
    const compare = (from: Tree, to: Tree) =>
      [...new Set([...from.keys(), ...to.keys()])].sort().flatMap((path) => {
        if (conflicts.has(path) || from.get(path) === to.get(path)) return [];
        return [{ path, kind: !from.has(path) ? 'new file' : !to.has(path) ? 'deleted' : 'modified' }];
      });
    const tracked = [...index.keys()];
    const untracked = new Set<string>();
    for (const path of work.keys()) {
      if (index.has(path) || conflicts.has(path) || this.ignored(path)) continue;
      // A folder with nothing tracked inside is listed once, like git does.
      const parts = path.split('/');
      const top = parts.slice(0, -1).findIndex((_, i) => !tracked.some((t) => t.startsWith(`${parts.slice(0, i + 1).join('/')}/`)));
      untracked.add(top === -1 ? path : `${parts.slice(0, top + 1).join('/')}/`);
    }
    return { staged: compare(headTree, index), changed: compare(index, work).filter((c) => c.kind !== 'new file'), untracked: [...untracked].sort(), conflicts: [...conflicts].sort() };
  }

  /** Puts a tree on disk in place of another one, leaving untracked files alone. */
  checkout(from: Tree, to: Tree) {
    const { files: disk } = this.host;
    for (const path of from.keys()) {
      if (to.has(path)) continue;
      const full = join(this.root, path);
      disk.remove(full);
      for (let dir = parentOf(full); dir !== this.root && disk.isDir(dir) && !disk.children(dir).length; dir = parentOf(dir)) disk.remove(dir);
    }
    for (const [path, text] of to) if (from.get(path) !== text || !disk.isFile(join(this.root, path))) disk.write(join(this.root, path), text);
  }

  commit(message: string, tree: Tree, parents: string[]): Commit {
    const author = `${this.host.settings.get('user.name') ?? 'You'} <${this.host.settings.get('user.email') ?? 'you@example.com'}>`;
    const commit: Commit = { id: newId(message + parents.join()), parents, message, tree: new Map(tree), author, date: now() };
    this.repo.commits.set(commit.id, commit);
    this.repo.moveHead(commit.id);
    return commit;
  }

  find(name: string): string {
    const { repo } = this;
    const [, base = '', back = ''] = /^(.*?)((?:~\d*|\^)*)$/.exec(name)!;
    let id = base === 'HEAD' || base === '@' ? repo.head : (repo.branches.get(base) ?? repo.tracking.get(base));
    if (!id && /^[0-9a-f]{4,40}$/.test(base)) id = [...repo.commits.keys()].find((c) => c.startsWith(base));
    for (const step of back.match(/~\d*|\^/g) ?? []) {
      for (let n = step === '^' || step === '~' ? 1 : Number(step.slice(1)); n > 0 && id; n--) id = repo.commits.get(id)!.parents[0];
    }
    if (!id) throw fatal(`ambiguous argument '${name}': unknown revision or path not in the working tree.`);
    return id;
  }

  /** The tracked or existing files a typed path stands for. */
  match(typed: string, known: Iterable<string>): string[] {
    const path = this.relative(this.host.files.resolve(this.host.cwd, typed));
    return [...known].filter((p) => path === '' || p === path || p.startsWith(`${path}/`));
  }
}

function stats(before: Tree, after: Tree): string[] {
  let [n, plus, minus] = [0, 0, 0];
  const modes: string[] = [];
  for (const path of [...new Set([...before.keys(), ...after.keys()])].sort()) {
    if (before.get(path) === after.get(path)) continue;
    n++;
    const lines = changes(before.get(path) ?? '', after.get(path) ?? '');
    plus += lines.filter((c) => c.sign === '+').length;
    minus += lines.filter((c) => c.sign === '-').length;
    if (!before.has(path)) modes.push(` create mode 100644 ${path}`);
    if (!after.has(path)) modes.push(` delete mode 100644 ${path}`);
  }
  const count = [` ${files(n)}`];
  if (plus) count.push(`${plus} insertion${plus === 1 ? '' : 's'}(+)`);
  if (minus) count.push(`${minus} deletion${minus === 1 ? '' : 's'}(-)`);
  return [count.join(', '), ...modes];
}

function diffText(before: Tree, after: Tree, only?: string[]): string {
  return [...new Set([...before.keys(), ...after.keys()])]
    .sort()
    .filter((path) => before.get(path) !== after.get(path) && (!only || only.includes(path)))
    .flatMap((path) => [
      `diff --git a/${path} b/${path}`,
      ...(before.has(path) ? [] : ['new file mode 100644']),
      ...(after.has(path) ? [] : ['deleted file mode 100644']),
      `--- ${before.has(path) ? `a/${path}` : '/dev/null'}`,
      `+++ ${after.has(path) ? `b/${path}` : '/dev/null'}`,
      ...hunks(before.get(path) ?? '', after.get(path) ?? ''),
    ])
    .join('\n');
}

function labels(repo: Repo, id: string): string {
  const names = [...repo.branches].filter(([name, at]) => at === id && name !== repo.branch).map(([name]) => name);
  const remote = [...repo.tracking].filter(([, at]) => at === id).map(([name]) => name);
  const head = repo.head === id ? [repo.branch ? `HEAD -> ${repo.branch}` : 'HEAD'] : [];
  const all = [...head, ...remote, ...names];
  return all.length ? ` (${all.join(', ')})` : '';
}

function switchTo(work: Work, id: string | undefined, branch: string | undefined) {
  const { repo } = work;
  if (repo.merging) throw fatal('cannot switch branch while merging');
  const [from, to] = [repo.headTree, id ? repo.commits.get(id)!.tree : new Map<string, string>()];
  const disk = work.tree();
  const lost = [...new Set([...from.keys(), ...to.keys()])].filter((path) => {
    if (from.get(path) === to.get(path)) return false;
    return repo.index.get(path) !== from.get(path) || (disk.get(path) !== from.get(path) && disk.get(path) !== to.get(path));
  });
  if (lost.length) {
    throw new GitError(`error: Your local changes to the following files would be overwritten by checkout:\n${lost.map((p) => `\t${p}`).join('\n')}\nPlease commit your changes or stash them before you switch branches.\nAborting`);
  }
  const index = new Map(repo.index);
  for (const path of new Set([...from.keys(), ...to.keys()])) {
    if (from.get(path) === to.get(path)) continue;
    if (to.has(path)) index.set(path, to.get(path)!);
    else index.delete(path);
  }
  const changed = new Map([...from].filter(([path, text]) => to.get(path) !== text));
  work.checkout(changed, new Map([...to].filter(([path, text]) => from.get(path) !== text)));
  repo.index = index;
  repo.branch = branch;
  repo.detached = branch ? undefined : id;
}

/** The newest commit both sides share. */
function mergeBase(repo: Repo, a: string, b: string): string | undefined {
  const mine = new Set(repo.history(a).map((c) => c.id));
  return repo.history(b).find((c) => mine.has(c.id))?.id;
}

function requireClean(work: Work, what: string) {
  const { staged, changed, conflicts } = work.status();
  if (conflicts.length) throw new GitError(`error: ${what} is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.`, 128);
  if (staged.length + changed.length) {
    throw new GitError(`error: Your local changes to the following files would be overwritten by merge:\n${[...new Set([...staged, ...changed].map((c) => `\t${c.path}`))].join('\n')}\nPlease commit your changes or stash them before you merge.\nAborting`);
  }
}

function combine(work: Work, base: Tree, theirs: Tree, label: string): Tree {
  const { repo } = work;
  const ours = repo.headTree;
  const out: Tree = new Map();
  for (const path of [...new Set([...base.keys(), ...ours.keys(), ...theirs.keys()])].sort()) {
    const [was, mine, other] = [base.get(path), ours.get(path), theirs.get(path)];
    let result = mine === was ? other : mine;
    if (mine !== was && other !== was && mine !== other) {
      const merged = mine === undefined || other === undefined ? { text: (mine ?? other)!, conflict: true } : merge3(was ?? '', mine, other, label);
      result = merged.text;
      if (merged.conflict) repo.conflicts.add(path);
    }
    if (result !== undefined) out.set(path, result);
  }
  work.checkout(ours, out);
  repo.index = new Map([...out].filter(([path]) => !repo.conflicts.has(path)));
  return out;
}

function merge(work: Work, target: string, label: string, message: string): string {
  const { repo } = work;
  const head = repo.head;
  const theirs = repo.commits.get(target)!;
  if (!head) {
    work.checkout(new Map(), theirs.tree);
    repo.moveHead(target);
    repo.index = new Map(theirs.tree);
    return '';
  }
  const base = mergeBase(repo, head, target);
  if (base === target) return 'Already up to date.';
  requireClean(work, 'Merging');
  if (!base) throw fatal('refusing to merge unrelated histories');
  const before = repo.headTree;
  if (base === head) {
    work.checkout(before, theirs.tree);
    repo.index = new Map(theirs.tree);
    repo.moveHead(target);
    return [`Updating ${short(head)}..${short(target)}`, 'Fast-forward', ...stats(before, theirs.tree)].join('\n');
  }
  const tree = combine(work, repo.commits.get(base)!.tree, theirs.tree, label);
  if (repo.conflicts.size) {
    repo.merging = { id: target, label: message };
    throw new GitError([...[...repo.conflicts].flatMap((p) => [`Auto-merging ${p}`, `CONFLICT (content): Merge conflict in ${p}`]), 'Automatic merge failed; fix conflicts and then commit the result.'].join('\n'));
  }
  work.commit(message, tree, [head, target]);
  return ["Merge made by the 'ort' strategy.", ...stats(before, tree)].join('\n');
}

const copyCommits = (from: Repo, to: Repo) => {
  for (const [id, commit] of from.commits) to.commits.set(id, commit);
};

function remoteOf(work: Work, name: string): Repo {
  const url = work.repo.remotes.get(name);
  if (!url) throw fatal(`'${name}' does not appear to be a git repository\nfatal: Could not read from remote repository.`);
  let remote = work.host.hub.get(url);
  if (!remote) work.host.hub.set(url, (remote = new Repo()));
  return remote;
}

function fetch(work: Work, name: string): string {
  const { repo } = work;
  const remote = remoteOf(work, name);
  copyCommits(remote, repo);
  const news: string[] = [];
  for (const [branch, id] of remote.branches) {
    const key = `${name}/${branch}`;
    const old = repo.tracking.get(key);
    if (old === id) continue;
    news.push(old ? `   ${short(old)}..${short(id)}  ${branch} -> ${key}` : ` * [new branch]      ${branch} -> ${key}`);
    repo.tracking.set(key, id);
  }
  return news.length ? `From ${repo.remotes.get(name)}\n${news.join('\n')}` : '';
}

/** Splits "-am 'text' file" style arguments into switches, their values and plain words. */
function read(args: string[], withValue: string[] = []) {
  const flags = new Set<string>();
  const values = new Map<string, string>();
  const words: string[] = [];
  let plain = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (plain || !arg.startsWith('-') || arg === '-') words.push(arg);
    else if (arg === '--') plain = true;
    else if (arg.startsWith('--')) {
      const [name, value] = arg.split(/=(.*)/s) as [string, string?];
      flags.add(name);
      if (withValue.includes(name)) values.set(name, value ?? args[++i] ?? '');
    } else {
      for (const [at, letter] of [...arg.slice(1)].entries()) {
        const name = `-${letter}`;
        flags.add(name);
        if (withValue.includes(name)) {
          values.set(name, arg.slice(at + 2) || (args[++i] ?? ''));
          break;
        }
      }
    }
  }
  const has = (...names: string[]) => names.some((n) => flags.has(n));
  const value = (...names: string[]) => names.map((n) => values.get(n)).find((v) => v !== undefined);
  return { flags, words, has, value, plain };
}

const commands: Record<string, (host: GitHost, args: string[]) => string> = {
  init(host, args) {
    const { words, value } = read(args, ['-b', '--initial-branch']);
    const root = host.files.resolve(host.cwd, words[0] ?? '.');
    const at = join(root, '.git');
    if (host.files.repos.has(at)) return `Reinitialized existing Git repository in ${at}/`;
    const repo = new Repo();
    repo.branch = value('-b', '--initial-branch') ?? 'main';
    host.files.mkdir(at);
    host.files.repos.set(at, repo);
    return `Initialized empty Git repository in ${at}/`;
  },

  clone(host, args) {
    const [url, folder] = read(args).words;
    if (!url) throw fatal('You must specify a repository to clone.');
    const remote = host.hub.get(url);
    if (!remote) throw fatal(`repository '${url}' not found`);
    const name = folder ?? nameOf(url).replace(/\.git$/, '');
    const root = host.files.resolve(host.cwd, name);
    if (host.files.exists(root) && host.files.children(root).length) throw fatal(`destination path '${name}' already exists and is not an empty directory.`);
    const repo = new Repo();
    host.files.mkdir(join(root, '.git'));
    host.files.repos.set(join(root, '.git'), repo);
    repo.remotes.set('origin', url);
    const work = new Work({ ...host, cwd: root });
    fetch(work, 'origin');
    const main = remote.branches.has('main') ? 'main' : [...remote.branches.keys()][0];
    if (main) {
      repo.branch = main;
      merge(work, repo.tracking.get(`origin/${main}`)!, '', '');
      repo.upstream.set(main, `origin/${main}`);
    }
    return `Cloning into '${name}'...${main ? '' : '\nwarning: You appear to have cloned an empty repository.'}`;
  },

  config(host, args) {
    const [name, value] = read(args).words;
    if (!name) return [...host.settings].map(([k, v]) => `${k}=${v}`).join('\n');
    if (value === undefined) {
      if (!host.settings.has(name)) throw new GitError('');
      return host.settings.get(name)!;
    }
    host.settings.set(name, value);
    return '';
  },

  status(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const { staged, changed, untracked, conflicts } = work.status();
    if (read(args).has('-s', '--short', '--porcelain')) {
      const marks = new Map<string, [string, string]>();
      for (const c of staged) marks.set(c.path, [c.kind === 'new file' ? 'A' : c.kind === 'deleted' ? 'D' : 'M', ' ']);
      for (const c of changed) marks.set(c.path, [marks.get(c.path)?.[0] ?? ' ', c.kind === 'deleted' ? 'D' : 'M']);
      for (const p of conflicts) marks.set(p, ['U', 'U']);
      return [...[...marks].sort(([a], [b]) => (a < b ? -1 : 1)).map(([p, m]) => `${m.join('')} ${p}`), ...untracked.map((p) => `?? ${p}`)].join('\n');
    }
    const out = [repo.branch ? `On branch ${repo.branch}` : `HEAD detached at ${short(repo.detached!)}`];
    const up = repo.branch && repo.upstream.get(repo.branch);
    const seen = up && repo.tracking.get(up);
    if (up && seen && repo.head) {
      const [mine, theirs] = [repo.history().map((c) => c.id), repo.history(seen).map((c) => c.id)];
      const ahead = mine.filter((id) => !theirs.includes(id)).length;
      const behind = theirs.filter((id) => !mine.includes(id)).length;
      const n = (k: number) => `${k} commit${k === 1 ? '' : 's'}`;
      if (ahead && behind) out.push(`Your branch and '${up}' have diverged,`, `and have ${ahead} and ${behind} different commits each, respectively.`);
      else if (ahead) out.push(`Your branch is ahead of '${up}' by ${n(ahead)}.`, '  (use "git push" to publish your local commits)');
      else if (behind) out.push(`Your branch is behind '${up}' by ${n(behind)}, and can be fast-forwarded.`, '  (use "git pull" to update your local branch)');
      else out.push(`Your branch is up to date with '${up}'.`);
    }
    if (!repo.head) out.push('', 'No commits yet');
    if (repo.merging) out.push('', ...(conflicts.length ? ['You have unmerged paths.', '  (fix conflicts and run "git commit")', '  (use "git merge --abort" to abort the merge)'] : ['All conflicts fixed but you are still merging.', '  (use "git commit" to conclude merge)']));
    const show = (c: { path: string; kind: string }) => `\t${`${c.kind}:`.padEnd(12)}${c.path}`;
    if (staged.length) out.push('', 'Changes to be committed:', repo.head ? '  (use "git restore --staged <file>..." to unstage)' : '  (use "git rm --cached <file>..." to unstage)', ...staged.map(show));
    if (conflicts.length) out.push('', 'Unmerged paths:', '  (use "git add <file>..." to mark resolution)', ...conflicts.map((p) => `\tboth modified:   ${p}`));
    if (changed.length) out.push('', 'Changes not staged for commit:', '  (use "git add <file>..." to update what will be committed)', '  (use "git restore <file>..." to discard changes in working directory)', ...changed.map(show));
    if (untracked.length) out.push('', 'Untracked files:', '  (use "git add <file>..." to include in what will be committed)', ...untracked.map((p) => `\t${p}`));
    if (!staged.length) {
      if (changed.length || conflicts.length) out.push('', 'no changes added to commit (use "git add" and/or "git commit -a")');
      else if (untracked.length) out.push('', 'nothing added to commit but untracked files present (use "git add" to track)');
      else if (!repo.merging) out.push(...(repo.head ? ['nothing to commit, working tree clean'] : ['', 'nothing to commit (create/copy files and use "git add" to track)']));
    }
    return out.join('\n');
  },

  add(host, args) {
    const work = new Work(host);
    const { words, has } = read(args);
    const all = has('-A', '--all');
    if (!words.length && !all) throw new GitError("Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?", 0);
    const disk = work.tree();
    const known = new Set([...disk.keys(), ...work.repo.index.keys(), ...work.repo.conflicts]);
    for (const word of all && !words.length ? [work.root] : words) {
      const found = work.match(word, known);
      const usable = found.filter((p) => work.repo.index.has(p) || work.repo.conflicts.has(p) || has('-f', '--force') || !work.ignored(p));
      if (!found.length && !host.files.isDir(host.files.resolve(host.cwd, word))) throw fatal(`pathspec '${word}' did not match any files`);
      if (found.length && !usable.length && work.relative(host.files.resolve(host.cwd, word))) {
        throw new GitError(`The following paths are ignored by one of your .gitignore files:\n${word}\nhint: Use -f if you really want to add them.`);
      }
      for (const path of usable) {
        work.repo.conflicts.delete(path);
        if (disk.has(path)) work.repo.index.set(path, disk.get(path)!);
        else work.repo.index.delete(path);
      }
    }
    return '';
  },

  commit(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const { has, value } = read(args, ['-m', '--message']);
    if (has('-a', '--all')) {
      const disk = work.tree();
      for (const path of [...repo.index.keys(), ...repo.conflicts]) {
        repo.conflicts.delete(path);
        if (disk.has(path)) repo.index.set(path, disk.get(path)!);
        else repo.index.delete(path);
      }
    }
    if (repo.conflicts.size) {
      throw new GitError(`error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.`, 128);
    }
    const old = repo.head ? repo.commits.get(repo.head)! : undefined;
    const amend = has('--amend');
    if (amend && !old) throw fatal('You have nothing to amend.');
    const message = value('-m', '--message') ?? (amend || has('--no-edit') ? (repo.merging?.label ?? old?.message) : repo.merging?.label);
    const before = amend ? (old!.parents[0] ? repo.commits.get(old!.parents[0])!.tree : new Map<string, string>()) : repo.headTree;
    const { staged } = work.status();
    if (!staged.length && !amend && !repo.merging && !has('--allow-empty')) throw new GitError(commands.status!(host, []));
    if (message === undefined) throw new GitError('error: no message. Write one with: git commit -m "your message"');
    if (!message.trim()) throw new GitError('Aborting commit due to empty commit message.');
    const parents = amend ? old!.parents : [...(old ? [old.id] : []), ...(repo.merging ? [repo.merging.id] : [])];
    const commit = work.commit(message, repo.index, parents);
    const merged = repo.merging;
    repo.merging = undefined;
    const head = `[${repo.branch ?? 'detached HEAD'}${parents.length ? '' : ' (root-commit)'} ${short(commit.id)}] ${message.split('\n')[0]}`;
    return merged ? head : [head, ...stats(before, commit.tree)].join('\n');
  },

  log(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const { has, words, value, flags } = read(args.map((a) => a.replace(/^-(\d+)$/, '-n$1')), ['-n', '--max-count']);
    if (!repo.head) throw fatal(`your current branch '${repo.branch}' does not have any commits yet`);
    let list = has('--all')
      ? [...new Map([...repo.branches.values(), ...repo.tracking.values(), repo.head].flatMap((id) => repo.history(id)).map((c) => [c.id, c])).values()].sort((a, b) => +b.date - +a.date)
      : repo.history(words[0] ? work.find(words[0]) : repo.head);
    const limit = value('-n', '--max-count');
    if (limit) list = list.slice(0, Number(limit));
    if (flags.has('--oneline')) return list.map((c) => `${short(c.id)}${labels(repo, c.id)} ${c.message.split('\n')[0]}`).join('\n');
    return list
      .map((c) => [`commit ${c.id}${labels(repo, c.id)}`, ...(c.parents.length > 1 ? [`Merge: ${c.parents.map(short).join(' ')}`] : []), `Author: ${c.author}`, `Date:   ${c.date.toString().slice(0, 24)}`, '', ...c.message.split('\n').map((l) => `    ${l}`)].join('\n'))
      .join('\n\n');
  },

  show(host, args) {
    const work = new Work(host);
    const commit = work.repo.commits.get(work.find(read(args).words[0] ?? 'HEAD'))!;
    const before = commit.parents[0] ? work.repo.commits.get(commit.parents[0])!.tree : new Map<string, string>();
    return [`commit ${commit.id}${labels(work.repo, commit.id)}`, `Author: ${commit.author}`, `Date:   ${commit.date.toString().slice(0, 24)}`, '', `    ${commit.message}`, '', diffText(before, commit.tree)].join('\n').trimEnd();
  },

  diff(host, args) {
    const work = new Work(host);
    const { has, words } = read(args);
    const { index, headTree, conflicts } = work.repo;
    const disk = work.tree();
    const names = words.filter((w) => !host.files.exists(host.files.resolve(host.cwd, w)) && !index.has(w));
    const paths = words.filter((w) => !names.includes(w));
    const only = paths.length ? paths.flatMap((w) => work.match(w, new Set([...disk.keys(), ...index.keys()]))) : undefined;
    const [a, b] = names.flatMap((n) => n.split('..')).map((n) => work.repo.commits.get(work.find(n))!.tree);
    if (a) return diffText(a, b ?? new Map([...disk].filter(([p]) => index.has(p))), only);
    if (has('--staged', '--cached')) return diffText(headTree, index, only);
    return diffText(index, new Map([...disk].filter(([p]) => index.has(p) && !conflicts.has(p))), only);
  },

  restore(host, args) {
    const work = new Work(host);
    const { words, has, value } = read(args, ['-s', '--source']);
    const { repo } = work;
    if (!words.length) throw fatal('you must specify path(s) to restore');
    const staged = has('--staged', '-S');
    const source = value('-s', '--source') ? repo.commits.get(work.find(value('-s', '--source')!))!.tree : staged ? repo.headTree : repo.index;
    for (const word of words) {
      const found = work.match(word, new Set([...source.keys(), ...repo.index.keys()]));
      if (!found.length) throw new GitError(`error: pathspec '${word}' did not match any file(s) known to git`);
      for (const path of found) {
        if (staged) {
          if (source.has(path)) repo.index.set(path, source.get(path)!);
          else repo.index.delete(path);
        }
        if (!staged || has('--worktree', '-W')) {
          if (source.has(path)) host.files.write(join(work.root, path), source.get(path)!);
          else host.files.remove(join(work.root, path));
        }
      }
    }
    return '';
  },

  reset(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const { words, has, plain } = read(args);
    const paths = plain ? words : words.filter((w) => w !== 'HEAD' && host.files.exists(host.files.resolve(host.cwd, w)));
    if (paths.length) return commands.restore!(host, ['--staged', ...paths]);
    const id = work.find(words[0] ?? 'HEAD');
    const target = repo.commits.get(id)!;
    if (has('--hard')) {
      work.checkout(new Map([...repo.headTree, ...repo.index]), target.tree);
      for (const [path, text] of target.tree) host.files.write(join(work.root, path), text);
    }
    if (!has('--soft')) {
      repo.index = new Map(target.tree);
      repo.conflicts.clear();
      repo.merging = undefined;
    }
    repo.moveHead(id);
    return has('--hard') ? `HEAD is now at ${short(id)} ${target.message}` : '';
  },

  revert(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const commit = repo.commits.get(work.find(read(args).words[0] ?? 'HEAD'))!;
    requireClean(work, 'Reverting');
    const parent = commit.parents[0] ? repo.commits.get(commit.parents[0])!.tree : new Map<string, string>();
    const before = repo.headTree;
    const tree = combine(work, commit.tree, parent, `parent of ${short(commit.id)}`);
    if (repo.conflicts.size) throw new GitError(`error: could not revert ${short(commit.id)}... ${commit.message}`);
    const made = work.commit(`Revert "${commit.message}"`, tree, [repo.head!]);
    return [`[${repo.branch} ${short(made.id)}] ${made.message}`, ...stats(before, tree)].join('\n');
  },

  branch(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const { words, has } = read(args);
    if (has('-d', '-D', '--delete')) {
      return words
        .map((name) => {
          const id = repo.branches.get(name);
          if (!id) throw new GitError(`error: branch '${name}' not found`);
          if (name === repo.branch) throw new GitError(`error: cannot delete branch '${name}' used by worktree at '${work.root}'`);
          if (!has('-D') && !repo.history().some((c) => c.id === id)) throw new GitError(`error: the branch '${name}' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ${name}'`);
          repo.branches.delete(name);
          return `Deleted branch ${name} (was ${short(id)}).`;
        })
        .join('\n');
    }
    if (has('-m', '-M')) {
      const [from, to] = words.length > 1 ? words : [repo.branch!, words[0]!];
      const id = repo.branches.get(from!);
      if (id) {
        repo.branches.delete(from!);
        repo.branches.set(to!, id);
      }
      if (repo.branch === from) repo.branch = to;
      return '';
    }
    if (words[0]) {
      if (repo.branches.has(words[0])) throw fatal(`a branch named '${words[0]}' already exists`);
      if (!repo.head) throw fatal(`not a valid object name: '${repo.branch}'`);
      repo.branches.set(words[0], words[1] ? work.find(words[1]) : repo.head);
      return '';
    }
    const local = [...repo.branches.keys()].sort().map((name) => `${name === repo.branch ? '*' : ' '} ${name}`);
    const remote = [...repo.tracking.keys()].sort();
    if (has('-r')) return remote.map((n) => `  ${n}`).join('\n');
    return [...(repo.branch ? [] : [`* (HEAD detached at ${short(repo.detached!)})`]), ...local, ...(has('-a') ? remote.map((n) => `  remotes/${n}`) : [])].join('\n');
  },

  switch(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const { words, value, has } = read(args, ['-c', '--create']);
    const create = value('-c', '--create');
    if (create) {
      if (repo.branches.has(create)) throw fatal(`a branch named '${create}' already exists`);
      const from = words[0] ? work.find(words[0]) : repo.head;
      if (from) repo.branches.set(create, from);
      if (from !== repo.head) switchTo(work, from, create);
      else [repo.branch, repo.detached] = [create, undefined];
      return `Switched to a new branch '${create}'`;
    }
    const name = words[0];
    if (!name) throw fatal('missing branch or commit argument');
    if (name === repo.branch) return `Already on '${name}'`;
    if (has('--detach')) {
      const id = work.find(name);
      switchTo(work, id, undefined);
      return `HEAD is now at ${short(id)} ${repo.commits.get(id)!.message}`;
    }
    const remote = repo.tracking.get(`origin/${name}`);
    if (!repo.branches.has(name) && remote) {
      repo.branches.set(name, remote);
      repo.upstream.set(name, `origin/${name}`);
    }
    if (!repo.branches.has(name)) throw fatal(`invalid reference: ${name}`);
    switchTo(work, repo.branches.get(name), name);
    return `Switched to branch '${name}'`;
  },

  checkout(host, args) {
    const work = new Work(host);
    const { words, value, plain } = read(args, ['-b']);
    if (value('-b')) return commands.switch!(host, ['-c', value('-b')!, ...words]);
    const name = words[0];
    if (!name) return '';
    if (plain) return commands.restore!(host, words);
    if (work.repo.branches.has(name) || work.repo.tracking.has(`origin/${name}`)) return commands.switch!(host, [name]);
    if (work.match(name, work.repo.index.keys()).length) return commands.restore!(host, words);
    try {
      work.find(name);
    } catch {
      throw new GitError(`error: pathspec '${name}' did not match any file(s) known to git`);
    }
    return commands.switch!(host, ['--detach', name]);
  },

  merge(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const { words, has, value } = read(args, ['-m']);
    if (has('--abort')) {
      if (!repo.merging) throw fatal('There is no merge to abort (MERGE_HEAD missing).');
      return commands.reset!(host, ['--hard', 'HEAD']) && '';
    }
    if (!words[0]) throw fatal('No commit specified and merge.defaultToUpstream not set.');
    let id: string;
    try {
      id = work.find(words[0]);
    } catch {
      throw new GitError(`merge: ${words[0]} - not something we can merge`);
    }
    if (repo.merging) throw fatal('You have not concluded your merge (MERGE_HEAD exists).');
    return merge(work, id, words[0], value('-m') ?? `Merge branch '${words[0]}'${repo.branch === 'main' ? '' : ` into ${repo.branch}`}`);
  },

  stash(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const what = args[0] ?? 'push';
    if (what === 'list') return repo.stash.map((s, i) => `stash@{${i}}: WIP on ${repo.branch}: ${short(s.base)} ${repo.commits.get(s.base)!.message}`).join('\n');
    if (what === 'pop' || what === 'apply') {
      const saved = repo.stash[0];
      if (!saved) throw new GitError('No stash entries found.');
      requireClean(work, 'Applying');
      const head = repo.headTree;
      const base = repo.commits.get(saved.base)!.tree;
      combine(work, base, saved.tree, 'Stashed changes');
      const added = [...repo.index].filter(([path]) => !base.has(path));
      repo.index = new Map([...head, ...added]);
      if (repo.conflicts.size) throw new GitError([...repo.conflicts].map((p) => `CONFLICT (content): Merge conflict in ${p}`).join('\n'));
      if (what === 'pop') repo.stash.shift();
      return commands.status!(host, []) + (what === 'pop' ? '\nDropped refs/stash@{0}' : '');
    }
    if (what !== 'push' && !what.startsWith('-')) throw fatal(`subcommand wasn't specified; 'push' can't be assumed due to unexpected token '${what}'`);
    const { staged, changed } = work.status();
    if (!staged.length && !changed.length) return 'No local changes to save';
    if (!repo.head) throw fatal('You do not have the initial commit yet');
    const disk = work.tree();
    const tree = new Map([...disk].filter(([path]) => repo.index.has(path)));
    repo.stash.unshift({ tree, index: new Map(repo.index), base: repo.head });
    const commit = repo.commits.get(repo.head)!;
    work.checkout(tree, commit.tree);
    repo.index = new Map(commit.tree);
    return `Saved working directory and index state WIP on ${repo.branch}: ${short(commit.id)} ${commit.message}`;
  },

  rm(host, args) {
    const work = new Work(host);
    const { words, has } = read(args);
    const out: string[] = [];
    for (const word of words) {
      const found = work.match(word, work.repo.index.keys());
      if (!found.length) throw fatal(`pathspec '${word}' did not match any files`);
      if (host.files.isDir(host.files.resolve(host.cwd, word)) && !has('-r')) throw fatal(`not removing '${word}' recursively without -r`);
      for (const path of found) {
        work.repo.index.delete(path);
        if (!has('--cached')) work.checkout(new Map([[path, '']]), new Map());
        out.push(`rm '${path}'`);
      }
    }
    return out.join('\n');
  },

  mv(host, args) {
    const work = new Work(host);
    const [typed, target] = read(args).words;
    if (!typed || !target) throw new GitError('usage: git mv <source> <destination>', 129);
    const { files: disk, cwd } = host;
    const from = disk.resolve(cwd, typed);
    const to = disk.isDir(disk.resolve(cwd, target)) ? join(disk.resolve(cwd, target), nameOf(from)) : disk.resolve(cwd, target);
    const { index } = work.repo;
    const moving = work.match(typed, index.keys());
    if (!moving.length || !disk.exists(from)) throw fatal(`${disk.exists(from) ? 'not under version control' : 'bad source'}, source=${typed}, destination=${target}`);
    if (disk.exists(to)) throw fatal(`destination exists, source=${typed}, destination=${target}`);
    disk.move(from, to);
    for (const path of moving) {
      index.set(work.relative(to) + path.slice(work.relative(from).length), index.get(path)!);
      index.delete(path);
    }
    return '';
  },

  remote(host, args) {
    const { repo } = new Work(host);
    const [what, name, url] = read(args).words;
    if (what === 'add') {
      if (!name || !url) throw new GitError('usage: git remote add <name> <url>', 129);
      if (repo.remotes.has(name)) throw new GitError(`error: remote ${name} already exists.`, 3);
      repo.remotes.set(name, url);
      return '';
    }
    if (what === 'set-url') {
      if (!name || !repo.remotes.has(name)) throw new GitError(`error: No such remote '${name}'`, 2);
      repo.remotes.set(name, url!);
      return '';
    }
    if (what === 'remove' || what === 'rm') {
      if (!repo.remotes.delete(name ?? '')) throw new GitError(`error: No such remote: '${name}'`, 2);
      for (const key of repo.tracking.keys()) if (key.startsWith(`${name}/`)) repo.tracking.delete(key);
      return '';
    }
    const verbose = args.includes('-v');
    return [...repo.remotes].flatMap(([n, u]) => (verbose ? [`${n}\t${u} (fetch)`, `${n}\t${u} (push)`] : [n])).join('\n');
  },

  push(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const { words, has } = read(args);
    const branch = words[1] ?? repo.branch;
    const up = repo.branch && repo.upstream.get(repo.branch);
    if (!repo.remotes.size) throw fatal('No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>');
    if (!words[1] && !up) throw fatal(`The current branch ${branch} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin ${branch}\n`);
    const name = words[0] ?? up!.split('/')[0]!;
    const remote = remoteOf(work, name);
    const url = repo.remotes.get(name)!;
    const id = repo.branches.get(branch!);
    if (!id) throw new GitError(`error: src refspec ${branch} does not match any\nerror: failed to push some refs to '${url}'`);
    const old = remote.branches.get(branch!);
    if (old && old !== id && !repo.history(id).some((c) => c.id === old) && !has('-f', '--force', '--force-with-lease')) {
      throw new GitError(`To ${url}\n ! [rejected]        ${branch} -> ${branch} (fetch first)\nerror: failed to push some refs to '${url}'\nhint: Updates were rejected because the remote contains work that you do not\nhint: have locally. Use 'git pull' before pushing again.`);
    }
    copyCommits(repo, remote);
    remote.branches.set(branch!, id);
    repo.tracking.set(`${name}/${branch}`, id);
    const setUp = has('-u', '--set-upstream');
    if (setUp) repo.upstream.set(branch!, `${name}/${branch}`);
    if (old === id) return 'Everything up-to-date';
    return [`To ${url}`, old ? `   ${short(old)}..${short(id)}  ${branch} -> ${branch}` : ` * [new branch]      ${branch} -> ${branch}`, ...(setUp ? [`branch '${branch}' set up to track '${name}/${branch}'.`] : [])].join('\n');
  },

  fetch(host, args) {
    const work = new Work(host);
    return fetch(work, read(args).words[0] ?? 'origin');
  },

  pull(host, args) {
    const work = new Work(host);
    const { repo } = work;
    const { words } = read(args);
    const up = words[1] ? `${words[0]}/${words[1]}` : repo.branch && repo.upstream.get(repo.branch);
    if (!up) throw new GitError(`There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\n\n    git pull <remote> <branch>`);
    const [name, ...rest] = up.split('/') as [string, ...string[]];
    const news = fetch(work, name);
    const id = repo.tracking.get(up);
    if (!id) throw fatal(`couldn't find remote ref ${rest.join('/')}`);
    try {
      return [news, merge(work, id, short(id), `Merge branch '${rest.join('/')}' of ${repo.remotes.get(name)!.replace(/\.git$/, '')}`)].filter(Boolean).join('\n');
    } catch (error) {
      throw new GitError([news, (error as Error).message].filter(Boolean).join('\n'));
    }
  },
};

export function git(host: GitHost, args: string[]): string {
  const [name, ...rest] = args;
  if (name === '--version' || name === 'version') return 'git version 2.52.0';
  if (!name || name === 'help' || name === '--help') return `الأوامر المتاحة في هذا التدريب:\n${Object.keys(commands).sort().join('  ')}`;
  const run = Object.hasOwn(commands, name) ? commands[name] : undefined;
  if (!run) throw new GitError(`git: '${name}' is not a git command. See 'git --help'.`);
  return run(host, rest);
}

/** The name shown in the prompt, the way Git Bash shows it. */
export function currentBranch(host: GitHost): string | undefined {
  const root = findRoot(host);
  if (root === undefined) return undefined;
  const repo = host.files.repos.get(join(root, '.git'))!;
  return (repo.branch ?? short(repo.detached!)) + (repo.merging ? '|MERGING' : '');
}

/** A plain summary of a repository for lesson checks. */
export function describeRepo(host: GitHost) {
  const work = new Work(host);
  const { repo } = work;
  const { staged, changed, untracked, conflicts } = work.status();
  const messages = (id: string | undefined) => (id ? repo.history(id).map((c) => c.message) : []);
  return {
    branch: repo.branch,
    branches: [...repo.branches.keys()].sort(),
    /** Commit messages, newest first. */
    log: messages(repo.head),
    logOf: (branch: string) => messages(repo.branches.get(branch) ?? repo.tracking.get(branch)),
    merges: repo.history().filter((c) => c.parents.length > 1).length,
    tracked: [...repo.headTree.keys()].sort(),
    committed: (path: string) => repo.headTree.get(path),
    filesOf: (message: string) => {
      const commit = repo.history().find((c) => c.message === message);
      const before = commit?.parents[0] ? repo.commits.get(commit.parents[0])!.tree : new Map<string, string>();
      return commit ? [...new Set([...commit.tree.keys(), ...before.keys()])].filter((p) => commit.tree.get(p) !== before.get(p)).sort() : [];
    },
    staged: staged.map((c) => c.path),
    changed: changed.map((c) => c.path),
    untracked,
    conflicts,
    clean: !staged.length && !changed.length && !untracked.length && !conflicts.length && !repo.merging,
    remotes: Object.fromEntries(repo.remotes),
    pushed: (branch: string, remote = 'origin') => {
      const there = work.host.hub.get(repo.remotes.get(remote) ?? '')?.branches.get(branch);
      return there !== undefined && there === repo.branches.get(branch);
    },
  };
}
