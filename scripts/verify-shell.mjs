// Runs every terminal lesson in a real shell with real Git, inside a temporary folder,
// and makes sure the practice terminal ends up with the same files and the same history.
// Usage: npm run verify:shell
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { parseLesson } from '../src/content/parse.ts';
import { ShellSession } from '../src/engines/shell/session.ts';

// Things learners may well type that no lesson happens to use.
const extra = `
mkdir -p a/b/c; cd a/b; touch c/x.txt; cd ../..; ls a/b/c | grep x; mv a/b/c/x.txt .; rmdir a/b/c; rm -r a
echo one > n.txt; echo two >> n.txt; echo three >> n.txt; head -n 2 n.txt > h.txt; tail -n 1 n.txt > t.txt; grep -v two n.txt > g.txt; sort n.txt > s.txt; cp *.txt /tmp; cat h.txt t.txt > both.txt
cd nowhere && echo no > no.txt; cd nowhere || echo yes > yes.txt; cat missing | wc -l; rm missing; rm -f missing; mkdir d; mkdir d; rm d; cp d e; touch q/w
mkdir -p src; echo a > src/a.js; cp -r src lib; mv lib old; mv src/a.js src/b.js; echo "it's 'fine'" > 'my file.txt'; cat 'my file.txt' > copy.txt; rm "my file.txt"
git status; git init r; cd r; git status; git log; git commit -m x; echo 1 > a; git add b; git add a; git commit -m first; echo 2 >> a; git diff > /dev/null; git commit -m no; git commit -am second; git log; git revert HEAD; git reset --soft HEAD~1; git commit -m again; git reset --hard HEAD~1
git init r; cd r; printf 2>/dev/null; echo 1 > a; git add .; git commit -m one; git switch -c f; echo 2 > b; git add b; git commit -m two; git switch main; ls; git merge f; git branch -d f; git branch -d main; git switch none; git checkout -b g; echo 3 > a; git checkout -- a; git checkout main; git branch -D g
git init r; cd r; echo 1 > a; echo x > keep; git add .; git commit -m base; git switch -c f; echo f > a; git commit -am f; git switch main; echo m > a; git commit -am m; git merge f; git status; git commit -m no; git merge --abort; git merge f; echo both > a; git add a; git commit -m merged; git log
git init r; cd r; echo 1 > a; git add a; git commit -m one; echo 2 > a; git switch -c f; git stash; git stash pop; git add a; git restore --staged a; git restore a; echo n > n; git add n; git restore --staged n; git rm a; git commit -m gone; ls
git init r; cd r; echo "*.log" > .gitignore; echo "build/" >> .gitignore; echo "/top.txt" >> .gitignore; mkdir build sub; echo 1 > x.log; echo 1 > build/y; echo 1 > top.txt; echo 1 > sub/top.txt; echo 1 > sub/z.log; git add .; git add x.log; git commit -m one; git status
git init r; cd r; echo 1 > .env; git add .; git commit -m oops; echo .env > .gitignore; git rm --cached .env; git add .gitignore; git commit -m safe; git status; ls -a > /dev/null
git init r; cd r; echo 1 > a; git add .; git commit -m one; git push; git push origin main; git remote add origin https://github.com/you/r.git; git push; git push -u origin main; cd ..; git clone https://github.com/you/r.git mate; cd mate; echo 2 > b; git add .; git commit -m two; git push; cd ../r; echo 3 > c; git add .; git commit -m three; git push; git pull --no-rebase; git push; cd ../mate; git pull; ls
git init r; cd r; echo l1 > a; echo l2 >> a; echo l3 >> a; echo l4 >> a; echo l5 >> a; git add .; git commit -m base; git switch -c f; echo l6 >> a; git commit -am end; git switch main; echo top > b; cat a >> b; mv b a; git commit -am start; git merge f; cat a; git status
git init r; cd r; echo 1 > a; git add .; git commit -m one; git switch -c f; echo 2 > a; git commit -am two; git switch main; echo 9 > a; git switch f; git commit -am mine; git switch f; git branch; git diff main f > /dev/null; git checkout HEAD~1; git switch main; git commit --amend -m better; git log
git init r; cd r; mkdir src; echo 1 > src/a; echo 2 > src/b; git add src/a; git status; git add src; git commit -m one; git mv src/a src/c; mv src/a src/c; git add -A; git commit -m moved; cd src; echo 3 > d; git add .; git commit -m d; cd ..; rm -r src; git status; git restore src; git log --oneline | wc -l
git init r; cd r; echo 1 > a; git add a; echo 2 > a; git status; git commit -m staged; git diff; git add a; git diff; git diff --staged; git commit -m rest; git show; git show HEAD~1; git log --oneline -n 1; git log -1; git show nothing
mkdir site; echo hi > site/i; mv site web; cd web; git init; git add .; git commit -m a; cd ..; mv web final; cd final; git status; cd ..; cp -r final other; cd other; echo 2 > i; git commit -am b; cd ../final; git log
git init r; cd r; echo a > f; git add .; git commit -m a; git switch -c x; echo x > only; git add .; git commit -m x; git switch main; echo local > only; git switch x; rm only; git switch x; git merge main; git switch main; git merge x; git merge x; git merge nope
`.trim().split('\n').map((line, i) => ({ key: `extra ${i + 1}`, lines: line.split('; ') }));

const lessons = readdirSync('content', { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap(({ name: track }) =>
  readdirSync(join('content', track)).filter((f) => f.endsWith('.md')).flatMap((file) => {
    const lesson = parseLesson(readFileSync(join('content', track, file), 'utf8'), track, file);
    return lesson.blocks.filter((b) => b.type === 'exercise' && b.engine === 'shell').map((b) => ({ key: `${track}/${file}#${b.id}`, lines: `${b.setup}\n${b.solution}`.split('\n') }));
  }),
);

const bash = process.platform === 'win32' ? 'C:/Program Files/Git/bin/bash.exe' : 'bash';
const temp = mkdtempSync(join(tmpdir(), 'verify-shell-'));

async function real(lines, id) {
  const root = join(temp, String(id)).replaceAll('\\', '/');
  mkdirSync(join(root, 'home'), { recursive: true });
  mkdirSync(join(root, 'hub'));
  mkdirSync(join(root, 'tmp'));
  const urls = [...new Set(lines.join('\n').match(/https:\/\/github\.com\/\S+/g) ?? [])];
  const config = ['[user]', 'name = You', 'email = you@example.com', '[init]', 'defaultBranch = main', '[core]', 'autocrlf = false', '[advice]', 'defaultBranchName = false', '[safe]', 'directory = *'];
  urls.forEach((url, i) => config.push(`[url "file:///${root.replace(/^\//, '')}/hub/${i}.git"]`, `insteadOf = ${url}`));
  writeFileSync(join(root, 'config'), config.join('\n'));
  const script = [
    ...urls.map((_, i) => `git init -q --bare "$ROOT/hub/${i}.git"`),
    'cd ~',
    // Every line runs in the same shell, like typing it. "=N" lines carry the exit codes back.
    ...lines.map((line) => `eval ${JSON.stringify(line.replaceAll('/tmp', '$ROOT/tmp')).replaceAll('`', '\\`').replace(/\$(?!ROOT)/g, '\\$')} >/dev/null 2>&1; echo "=$?"`),
    'cd ~; echo "#files"; find . -name .git -prune -o -type f -print | sort | while read -r f; do echo "$f:$(tr "\\n" "~" < "$f")"; done; find . -name .git -prune -o -type d -print | sort',
    'for g in $(find . -name .git -prune | sort); do cd "$g/.."; echo "#repo $g"; git branch --format="%(refname:short)" | sort; echo "HEAD $(git branch --show-current)"; git log --format=%s 2>/dev/null | sort; git status --porcelain | sort; cd ~; done',
  ];
  writeFileSync(join(root, 'run.sh'), script.join('\n'));
  const { stdout: out } = await promisify(execFile)(bash, [join(root, 'run.sh')], {
    encoding: 'utf8',
    env: { ...process.env, HOME: `${root}/home`, ROOT: root, GIT_CONFIG_GLOBAL: `${root}/config`, GIT_CONFIG_NOSYSTEM: '1', GIT_EDITOR: 'true', GIT_MERGE_AUTOEDIT: 'no', LC_ALL: 'C' },
  });
  // Git names the address in merge messages, and here that address is a temporary folder.
  return out.trim().replace(/file:\/\/\S*\/hub\/(\d+)/g, (_, n) => urls[n].replace(/\.git$/, '')).split('\n');
}

function pretend(lines) {
  const session = new ShellSession();
  session.files.mkdir('/tmp');
  const out = lines.map((line) => {
    session.execute(line);
    return session.failed ? 'x' : '=0';
  });
  const { files } = session;
  const byte = (a, b) => (Buffer.from(a) < Buffer.from(b) ? -1 : 1);
  const home = (p) => `.${p.slice('/home/you'.length)}`;
  const inside = (p) => p.startsWith('/home/you') && !p.includes('/.git/') && !p.endsWith('/.git');
  out.push('#files');
  out.push(...[...files.texts.keys()].filter(inside).map(home).sort(byte).map((f) => `${f}:${files.texts.get(`/home/you${f.slice(1)}`).replaceAll('\n', '~')}`));
  out.push(...[...files.dirs].filter(inside).map(home).sort(byte));
  for (const at of [...files.repos.keys()].map(home).sort(byte)) {
    const repo = session.facts().repo(`~/${at.slice(2).replace(/\/?\.git$/, '') || '.'}`);
    session.cwd = `/home/you${at.slice(1).replace(/\/\.git$/, '')}`;
    out.push(`#repo ${at}`, ...repo.branches, `HEAD ${repo.branch ?? ''}`, ...[...repo.log].sort(byte), ...session.execute('git status --porcelain').split('\n').filter(Boolean).sort(byte));
  }
  return out;
}

let failures = 0;
const cases = [...lessons, ...extra];
try {
  if (process.platform === 'win32' && !existsSync(bash)) throw new Error('Git for Windows is needed to run this check.');
  const check = async ({ key, lines }, i) => {
    const clean = lines.filter((l) => l.trim() && !l.startsWith('printf'));
    // Only success or failure matters, not the exact exit code.
    const expected = (await real(clean, i)).map((l) => (/^=[1-9]/.test(l) ? 'x' : l));
    const actual = pretend(clean);
    const at = expected.findIndex((l, n) => l.trimEnd() !== actual[n]?.trimEnd());
    if (at === -1 && expected.length === actual.length) return;
    failures++;
    const n = at === -1 ? expected.length : at;
    console.log(`✗ ${key}\n    ${n < clean.length ? `after: ${clean[n]}` : 'at the end'}\n    real:     ${JSON.stringify(expected[n])}\n    practice: ${JSON.stringify(actual[n])}`);
  };
  const queue = [...cases.entries()];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) await check(next[1], next[0]);
  }));
  console.log(`shell: ${cases.length - failures} of ${cases.length} scripts behave like the real thing.`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
process.exit(failures ? 1 : 0);
