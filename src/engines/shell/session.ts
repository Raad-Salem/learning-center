import { toLines } from './diff.ts';
import { Files, HOME, join, nameOf, parentOf } from './files.ts';
import { currentBranch, describeRepo, git, GitError, type Repo } from './git.ts';

interface Word {
  text: string;
  /** Quoted text is taken as it is: no wildcards and no ~. */
  quoted: boolean;
}
type Operator = '|' | '&&' | '||' | ';' | '>' | '>>';
type Token = Word | Operator;

class ShellError extends Error {
  readonly code: number;
  constructor(message: string, code = 1) {
    super(message);
    this.code = code;
  }
}

function tokenize(line: string): Token[] {
  const tokens: Token[] = [];
  let word: Word | undefined;
  const add = (text: string, quoted: boolean) => {
    word ??= { text: '', quoted: false };
    word.text += text;
    word.quoted ||= quoted;
  };
  const end = () => {
    if (word) tokens.push(word);
    word = undefined;
  };
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (ch === "'" || ch === '"') {
      let text = '';
      for (i++; line[i] !== ch; i++) {
        if (i >= line.length) throw new ShellError(`bash: unexpected EOF while looking for matching \`${ch}'`, 2);
        if (ch === '"' && line[i] === '\\' && '"\\$`'.includes(line[i + 1] ?? ' ')) i++;
        text += line[i];
      }
      add(text, true);
    } else if (ch === '\\' && i + 1 < line.length) add(line[++i]!, true);
    else if (/\s/.test(ch)) end();
    else if (ch === '#' && !word) break;
    else if (ch === '|' || ch === '&' || ch === ';' || ch === '>') {
      end();
      const two = line.slice(i, i + 2);
      if (two === '&&' || two === '||' || two === '>>') {
        tokens.push(two);
        i++;
      } else if (ch === '&') throw new ShellError("bash: syntax error near unexpected token `&'", 2);
      else tokens.push(ch);
    } else add(ch, false);
  }
  end();
  return tokens;
}

interface Call {
  session: ShellSession;
  files: Files;
  args: string[];
  /** Single letters given after a dash. */
  flags: Set<string>;
  words: string[];
  stdin: string | undefined;
  path: (typed: string) => string;
}

const withEnd = (text: string) => (text && !text.endsWith('\n') ? `${text}\n` : text);

/** The text a reading command works on: its files, or what came through the pipe. */
function input({ files, words, stdin, path }: Call, command: string): { name: string; text: string }[] {
  if (!words.length) {
    if (stdin === undefined) throw new ShellError(`${command}: missing file operand`);
    return [{ name: '', text: stdin }];
  }
  return words.map((name) => {
    if (files.isDir(path(name))) throw new ShellError(`${command}: ${name}: Is a directory`);
    const text = files.texts.get(path(name));
    if (text === undefined) throw new ShellError(`${command}: ${name}: No such file or directory`);
    return { name, text };
  });
}

function transfer(command: 'cp' | 'mv', { files, flags, words, path }: Call) {
  if (words.length < 2) throw new ShellError(words.length ? `${command}: missing destination file operand after '${words[0]}'` : `${command}: missing file operand`);
  const target = path(words.at(-1)!);
  const sources = words.slice(0, -1);
  if (sources.length > 1 && !files.isDir(target)) throw new ShellError(`${command}: target '${words.at(-1)}': No such file or directory`);
  for (const typed of sources) {
    const from = path(typed);
    if (!files.exists(from)) throw new ShellError(`${command}: cannot stat '${typed}': No such file or directory`);
    if (command === 'cp' && files.isDir(from) && !flags.has('r') && !flags.has('R')) throw new ShellError(`cp: -r not specified; omitting directory '${typed}'`);
    const to = files.isDir(target) ? join(target, nameOf(from)) : target;
    if (to === from) throw new ShellError(`${command}: '${typed}' and '${words.at(-1)}' are the same file`);
    if (to.startsWith(`${from}/`)) throw new ShellError(`${command}: cannot ${command === 'cp' ? 'copy' : 'move'} '${typed}' to a subdirectory of itself, '${words.at(-1)}/${nameOf(from)}'`);
    if (!files.isDir(parentOf(to))) throw new ShellError(`${command}: cannot ${command === 'cp' ? 'create regular file' : 'move'} '${words.at(-1)}': No such file or directory`);
    if (command === 'cp') files.copy(from, to);
    else files.move(from, to);
  }
}

const lineCount = (args: string[], words: string[]) => {
  const at = args.findIndex((a) => /^-n?\d*$/.test(a) && a !== '-');
  if (at === -1) return { n: 10, words };
  const inline = args[at]!.replace(/^-n?/, '');
  return inline ? { n: Number(inline), words } : { n: Number(args[at + 1]), words: words.filter((w) => w !== args[at + 1]) };
};

const about: Record<string, string> = {
  pwd: 'أين أنا الآن؟ يطبع مسار المجلد الحالي',
  ls: 'اعرض ما في المجلد. ‎ls -a يعرض المخفي، وls -l يعرض التفاصيل',
  cd: 'ادخل إلى مجلد. ‎cd .. يرجع خطوة، وcd وحدها ترجع إلى مجلدك',
  mkdir: 'أنشئ مجلدًا. ‎mkdir -p a/b ينشئ المسار كله',
  touch: 'أنشئ ملفًا فارغًا',
  cat: 'اعرض محتوى ملف',
  echo: 'اطبع نصًا. ‎echo "نص" > file يكتبه في ملف، و>> يضيفه في آخره',
  cp: 'انسخ ملفًا. ‎cp -r للمجلد',
  mv: 'انقل ملفًا أو غيّر اسمه',
  rm: 'احذف ملفًا نهائيًا. ‎rm -r للمجلد',
  rmdir: 'احذف مجلدًا فارغًا',
  head: 'أول 10 أسطر من ملف. ‎head -n 3 لأول ثلاثة',
  tail: 'آخر 10 أسطر من ملف',
  grep: 'ابحث عن كلمة داخل ملف: ‎grep "كلمة" file',
  wc: 'عُدّ الأسطر: ‎wc -l file',
  sort: 'رتّب الأسطر',
  find: 'اعرض كل الملفات داخل مجلد',
  history: 'الأوامر التي كتبتها',
  git: 'سجل نسخ مشروعك. اكتب git help',
  clear: 'امسح الشاشة',
  help: 'هذه القائمة',
};

const elsewhere = ['node', 'npm', 'npx', 'python', 'python3', 'pip', 'java', 'code', 'nano', 'vim', 'vi', 'curl', 'ssh', 'apt', 'brew', 'docker', 'gh'];

const commands: Record<string, (call: Call) => string | void> = {
  pwd: ({ session }) => session.cwd,
  whoami: () => 'you',
  clear: () => {},
  help: () => Object.entries(about).map(([name, text]) => `${name.padEnd(9)}${text}`).join('\n'),
  man: ({ words }) => (words[0] && about[words[0]] ? `${words[0]}: ${about[words[0]]}` : 'اكتب: man اسم-الأمر، مثل man ls'),
  history: ({ session }) => session.history.map((line, i) => `${String(i + 1).padStart(4)}  ${line}`).join('\n'),

  cd({ session, files, words, path }) {
    const typed = words[0] ?? '~';
    const to = typed === '-' ? session.previous : path(typed);
    if (files.isFile(to)) throw new ShellError(`bash: cd: ${typed}: Not a directory`);
    if (!files.isDir(to)) throw new ShellError(`bash: cd: ${typed}: No such file or directory`);
    [session.previous, session.cwd] = [session.cwd, to];
    return typed === '-' ? to : '';
  },

  ls({ files, flags, words, path }) {
    const show = (dir: string) => {
      const names = files.children(dir).filter((n) => flags.has('a') || flags.has('A') || !n.startsWith('.'));
      if (flags.has('a')) names.unshift('.', '..');
      return names.map((name) => row(name, name === '.' || name === '..' ? dir : join(dir, name))).join(flags.has('l') || flags.has('1') ? '\n' : '  ');
    };
    const row = (name: string, full: string) => {
      const label = files.isDir(full) && !name.startsWith('.') ? `${name}/` : name === '.git' ? '.git/' : name;
      if (!flags.has('l')) return label;
      const size = new TextEncoder().encode(files.texts.get(full) ?? '').length;
      return `${files.isDir(full) ? 'drwxr-xr-x' : '-rw-r--r--'} you ${String(files.isDir(full) ? 4096 : size).padStart(6)} ${label}`;
    };
    const targets = words.length ? words : ['.'];
    return targets
      .map((typed) => {
        const full = path(typed);
        if (files.isFile(full)) return row(typed, full);
        if (!files.isDir(full)) throw new ShellError(`ls: cannot access '${typed}': No such file or directory`, 2);
        return targets.length > 1 ? `${typed}:\n${show(full)}` : show(full);
      })
      .join('\n');
  },

  mkdir({ files, flags, words, path }) {
    if (!words.length) throw new ShellError('mkdir: missing operand');
    for (const typed of words) {
      const full = path(typed);
      if (files.exists(full) && !(flags.has('p') && files.isDir(full))) throw new ShellError(`mkdir: cannot create directory '${typed}': File exists`);
      if (!files.isDir(parentOf(full)) && !flags.has('p')) throw new ShellError(`mkdir: cannot create directory '${typed}': No such file or directory`);
      files.mkdir(full);
    }
  },

  touch({ files, words, path }) {
    if (!words.length) throw new ShellError('touch: missing file operand');
    for (const typed of words) {
      const full = path(typed);
      if (!files.isDir(parentOf(full))) throw new ShellError(`touch: cannot touch '${typed}': No such file or directory`);
      if (!files.exists(full)) files.write(full, '');
    }
  },

  cat: (call) => input(call, 'cat').map((f) => withEnd(f.text)).join(''),
  echo: ({ args }) => `${(args[0] === '-n' ? args.slice(1) : args).join(' ')}${args[0] === '-n' ? '' : '\n'}`,
  cp: (call) => transfer('cp', call),
  mv: (call) => transfer('mv', call),

  rm({ session, files, flags, words, path }) {
    if (!words.length && !flags.has('f')) throw new ShellError('rm: missing operand');
    for (const typed of words) {
      const full = path(typed);
      if (full === '/') throw new ShellError("rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe");
      if (!files.exists(full)) {
        if (flags.has('f')) continue;
        throw new ShellError(`rm: cannot remove '${typed}': No such file or directory`);
      }
      if (files.isDir(full) && !flags.has('r') && !flags.has('R')) throw new ShellError(`rm: cannot remove '${typed}': Is a directory`);
      if (session.cwd === full || session.cwd.startsWith(`${full}/`) || HOME.startsWith(full)) throw new ShellError(`rm: refusing to remove '.' or '..' directory: skipping '${typed}'`);
      files.remove(full);
    }
  },

  rmdir({ files, words, path }) {
    for (const typed of words) {
      const full = path(typed);
      if (!files.isDir(full)) throw new ShellError(`rmdir: failed to remove '${typed}': ${files.isFile(full) ? 'Not a directory' : 'No such file or directory'}`);
      if (files.children(full).length) throw new ShellError(`rmdir: failed to remove '${typed}': Directory not empty`);
      files.remove(full);
    }
  },

  head(call) {
    const { n, words } = lineCount(call.args, call.words);
    return input({ ...call, words }, 'head').map((f) => toLines(f.text).slice(0, n).join('\n')).join('\n');
  },
  tail(call) {
    const { n, words } = lineCount(call.args, call.words);
    return input({ ...call, words }, 'tail').map((f) => toLines(f.text).slice(-n).join('\n')).join('\n');
  },
  sort: (call) => input(call, 'sort').flatMap((f) => toLines(f.text)).sort().join('\n'),

  wc(call) {
    return input(call, 'wc')
      .map(({ name, text }) => {
        const [lines, words] = [toLines(text).length, text.split(/\s+/).filter(Boolean).length];
        const parts = [...(!call.flags.size || call.flags.has('l') ? [lines] : []), ...(!call.flags.size || call.flags.has('w') ? [words] : [])];
        return `${parts.join(' ')}${name ? ` ${name}` : ''}`;
      })
      .join('\n');
  },

  grep(call) {
    const { files, flags, path } = call;
    const [pattern, ...rest] = call.words;
    if (pattern === undefined) throw new ShellError('usage: grep [-i] [-n] [-r] pattern [file]', 2);
    let regex: RegExp;
    try {
      regex = new RegExp(pattern, flags.has('i') ? 'i' : '');
    } catch {
      regex = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags.has('i') ? 'i' : '');
    }
    const base = path(rest[0] ?? '.');
    const sources =
      flags.has('r') && files.isDir(base)
        ? files.under(base).map((full) => ({ name: `${rest[0] && rest[0] !== '.' ? `${rest[0].replace(/\/$/, '')}/` : ''}${full.slice(base.length + 1)}`, text: files.texts.get(full)! }))
        : input({ ...call, words: rest }, 'grep');
    const named = sources.length > 1 || flags.has('r');
    const found = sources.flatMap(({ name, text }) =>
      toLines(text).flatMap((line, i) => (regex.test(line) === flags.has('v') ? [] : [`${named ? `${name}:` : ''}${flags.has('n') ? `${i + 1}:` : ''}${line}`])),
    );
    // Like the real one, finding nothing counts as failing, but says nothing.
    if (!found.length) throw new ShellError('');
    return found.join('\n');
  },

  find({ files, words, path }) {
    const typed = words[0] ?? '.';
    const base = path(typed);
    if (!files.isDir(base)) throw new ShellError(`find: '${typed}': No such file or directory`);
    return [typed, ...[...files.dirs, ...files.texts.keys()].filter((p) => p.startsWith(`${base}/`)).sort().map((p) => `${typed.replace(/\/$/, '')}${p.slice(base.length)}`)].join('\n');
  },

  git: ({ session, args }) => git(session, args),
};

/** A practice terminal. It understands everyday file commands and Git, and only ever touches its own pretend disk. */
export class ShellSession {
  readonly files = new Files();
  readonly hub = new Map<string, Repo>();
  readonly settings = new Map<string, string>();
  history: string[] = [];
  cwd = HOME;
  previous = HOME;
  /** Whether the last command ended with an error. */
  failed = false;

  get prompt(): string {
    const place = this.cwd === HOME || this.cwd.startsWith(`${HOME}/`) ? `~${this.cwd.slice(HOME.length)}` : this.cwd;
    const branch = currentBranch(this);
    return `${place}${branch ? ` (${branch})` : ''} $`;
  }

  /** Turns ~ and * into real paths, the way the shell does before a command sees them. */
  private expand(word: Word): string[] {
    if (word.quoted) return [word.text];
    if (word.text === '~' || word.text.startsWith('~/')) return [HOME + word.text.slice(1)];
    if (!/[*?]/.test(word.text)) return [word.text];
    const at = word.text.lastIndexOf('/') + 1;
    const [folder, pattern] = [word.text.slice(0, at), word.text.slice(at)];
    const regex = new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*').replaceAll('?', '.')}$`);
    const names = this.files.children(this.files.resolve(this.cwd, folder || '.')).filter((n) => regex.test(n) && (pattern.startsWith('.') || !n.startsWith('.')));
    return names.length ? names.map((n) => folder + n) : [word.text];
  }

  private run(tokens: Token[], stdin?: string): string {
    const words: string[] = [];
    let output: { path: string; append: boolean } | undefined;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]!;
      if (typeof token !== 'string') words.push(...this.expand(token));
      else {
        const target = tokens[++i];
        if (!target || typeof target === 'string') throw new ShellError("bash: syntax error near unexpected token `newline'", 2);
        output = { path: this.expand(target)[0]!, append: token === '>>' };
      }
    }
    const [name, ...args] = words;
    const nowhere = output?.path === '/dev/null';
    const to = output && !nowhere && this.files.resolve(this.cwd, output.path);
    if (to) {
      if (this.files.isDir(to)) throw new ShellError(`bash: ${output!.path}: Is a directory`);
      if (!this.files.isDir(parentOf(to))) throw new ShellError(`bash: ${output!.path}: No such file or directory`);
    }
    let text = '';
    if (name) {
      const command = Object.hasOwn(commands, name) ? commands[name] : undefined;
      if (!command) throw new ShellError(elsewhere.includes(name) ? `${name}: برنامج حقيقي، لكنه غير موجود في هذا التدريب. جرّبه على جهازك.` : `bash: ${name}: command not found`, 127);
      const dashed = args.filter((a) => /^-[a-zA-Z0-9]/.test(a));
      text =
        command({
          session: this,
          files: this.files,
          args,
          flags: new Set(dashed.flatMap((a) => [...a.slice(1)])),
          words: name === 'echo' ? args : args.filter((a) => !dashed.includes(a) && a !== '--'),
          stdin,
          path: (typed) => this.files.resolve(this.cwd, typed),
        }) || '';
    }
    if (!to) return nowhere ? '' : text;
    this.files.write(to, (output!.append ? (this.files.texts.get(to) ?? '') : '') + withEnd(text));
    return '';
  }

  execute(line: string): string {
    if (!line.trim()) return '';
    this.history.push(line.trim());
    const shown: string[] = [];
    this.failed = false;
    try {
      const tokens = tokenize(line);
      let part: Token[] = [];
      let piped: string | undefined;
      let skip = false;
      const finish = (next: Operator | undefined) => {
        if (!part.length && !next) return;
        if (!part.length) throw new ShellError(`bash: syntax error near unexpected token \`${next}'`, 2);
        if (!skip) {
          try {
            const text = this.run(part, piped);
            this.failed = false;
            if (next === '|') piped = text;
            else if (text) shown.push(text.replace(/\n$/, ''));
          } catch (error) {
            if (!(error instanceof ShellError || error instanceof GitError)) throw error;
            this.failed = error.code !== 0;
            if (error.message) shown.push(error.message);
            if (next === '|') piped = '';
          }
        }
        if (next !== '|') {
          piped = undefined;
          skip = next === '&&' ? this.failed || skip : next === '||' ? !this.failed || skip : false;
        }
        part = [];
      };
      for (const token of tokens) {
        if (token === '|' || token === '&&' || token === '||' || token === ';') finish(token);
        else part.push(token);
      }
      finish(undefined);
    } catch (error) {
      if (!(error instanceof ShellError)) throw error;
      this.failed = true;
      shown.push(error.message);
    }
    return shown.join('\n');
  }

  /** What the Tab key would turn the line into. */
  complete(line: string): string {
    const typed = /[^\s|;&>]*$/.exec(line)![0];
    if (!typed) return line;
    const at = typed.lastIndexOf('/') + 1;
    const [folder, start] = [typed.slice(0, at), typed.slice(at)];
    const dir = this.files.resolve(this.cwd, folder || '.');
    const names = line === typed ? Object.keys(commands) : this.files.children(dir);
    const fits = names.filter((name) => name.startsWith(start) && (start.startsWith('.') || !name.startsWith('.')));
    if (!fits.length) return line;
    let shared = fits[0]!;
    while (!fits.every((name) => name.startsWith(shared))) shared = shared.slice(0, -1);
    const end = fits.length > 1 ? '' : this.files.isDir(join(dir, shared)) && line !== typed ? '/' : ' ';
    return line.slice(0, line.length - start.length) + shared + end;
  }

  /** What lesson checks can ask about. */
  facts() {
    const at = (path: string) => this.files.resolve(HOME, path);
    return {
      cwd: this.cwd.replace(HOME, '~'),
      history: this.history,
      has: (path: string) => this.files.exists(at(path)),
      isDir: (path: string) => this.files.isDir(at(path)),
      read: (path: string) => this.files.texts.get(at(path)),
      names: (path: string) => this.files.children(at(path)),
      used: (command: string) => this.history.some((line) => line.split(/&&|\|\||[|;]/).some((part) => part.trim() === command || part.trim().startsWith(`${command} `))),
      repo: (path: string) => describeRepo({ files: this.files, cwd: at(path), hub: this.hub, settings: this.settings }),
    };
  }
}
