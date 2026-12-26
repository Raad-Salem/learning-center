import { describe, expect, it } from 'vitest';
import { ShellSession } from './session.ts';

function shell(...lines: string[]) {
  const session = new ShellSession();
  const output = lines.map((line) => session.execute(line));
  return { session, output, last: output.at(-1)!, facts: session.facts() };
}

describe('ShellSession files', () => {
  it('moves around and shows the place in the prompt', () => {
    const { session, last } = shell('mkdir -p site/css', 'cd site/css', 'pwd');
    expect(last).toBe('/home/you/site/css');
    expect(session.prompt).toBe('~/site/css $');
  });

  it('writes, appends, pipes and stops a chain after a failure', () => {
    const { facts, last, session } = shell('echo one > a.txt', 'echo "two words" >> a.txt', 'cd missing && echo never > b.txt', 'cat a.txt | grep two');
    expect(facts.read('a.txt')).toBe('one\ntwo words\n');
    expect(facts.has('b.txt')).toBe(false);
    expect(last).toBe('two words');
    expect(session.failed).toBe(false);
  });

  it('refuses to delete folders by accident, the home folder, or the whole disk', () => {
    const { output, facts } = shell('mkdir d', 'rm d', 'rm -rf ~', 'rm -rf /', 'rm -rf ..');
    expect(output[1]).toContain('Is a directory');
    expect(output.slice(2).every(Boolean)).toBe(true);
    expect(facts.has('d')).toBe(true);
  });

  it('says so when a program only exists on a real computer', () => {
    const { last, session } = shell('npm install');
    expect(last).toContain('جهازك');
    expect(session.failed).toBe(true);
    expect(shell('constructor').last).toBe('bash: constructor: command not found');
  });

  it('completes names with Tab', () => {
    const { session } = shell('mkdir site', 'touch site/index.html site/info.txt');
    expect(session.complete('cd si')).toBe('cd site/');
    expect(session.complete('cat site/i')).toBe('cat site/in');
    expect(session.complete('cat site/ind')).toBe('cat site/index.html ');
    expect(session.complete('cat nothing')).toBe('cat nothing');
  });
});

describe('ShellSession git', () => {
  const start = ['mkdir site', 'cd site', 'git init', 'echo one > a.txt', 'git add .', 'git commit -m "first"'];

  it('shows the branch in the prompt and a clean status after a commit', () => {
    const { session, last, facts } = shell(...start, 'git status');
    expect(session.prompt).toBe('~/site (main) $');
    expect(last).toBe('On branch main\nnothing to commit, working tree clean');
    expect(facts.repo('site')).toMatchObject({ log: ['first'], clean: true, tracked: ['a.txt'] });
  });

  it('writes a diff like the real one', () => {
    const { last } = shell(...start, 'echo two >> a.txt', 'git diff');
    expect(last.split('\n').slice(2)).toEqual(['+++ b/a.txt', '@@ -1 +1,2 @@', ' one', '+two']);
  });

  it('merges edits in different places and marks edits in the same place', () => {
    const lines = ['printf', 'git switch -c blue', 'echo blue > a.txt', 'git commit -am blue', 'git switch main', 'echo red > a.txt', 'git commit -am red', 'git merge blue'];
    const { session, facts, last } = shell(...start, ...lines);
    expect(last).toContain('CONFLICT');
    expect(facts.read('site/a.txt')).toBe('<<<<<<< HEAD\nred\n=======\nblue\n>>>>>>> blue\n');
    expect(facts.repo('site').conflicts).toEqual(['a.txt']);
    session.execute('echo purple > a.txt');
    session.execute('git add a.txt');
    session.execute('git commit -m "both"');
    expect(facts.repo('site')).toMatchObject({ clean: true, merges: 1, conflicts: [] });
  });

  it('rejects a push that would erase a teammate\'s work, until it is pulled', () => {
    const url = 'https://github.com/you/site.git';
    const { output, facts } = shell(...start, `git remote add origin ${url}`, 'git push -u origin main', 'cd ..', `git clone ${url} mate`, 'cd mate', 'echo hi > b.txt', 'git add .', 'git commit -m theirs', 'git push', 'cd ../site', 'echo 3 > c.txt', 'git add .', 'git commit -m mine', 'git push', 'git pull', 'git push');
    expect(output.at(-3)).toContain('[rejected]');
    expect(facts.has('site/b.txt')).toBe(true);
    expect(facts.repo('site').pushed('main')).toBe(true);
  });
});
