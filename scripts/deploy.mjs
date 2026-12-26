// Publishes dist/ to the gh-pages branch, which GitHub Pages serves.
// It writes the commit directly, so your branch, index and working files are never touched.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const temp = mkdtempSync(join(tmpdir(), 'deploy-'));
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, GIT_INDEX_FILE: join(temp, 'index') }, stdio: ['ignore', 'pipe', 'inherit'] }).trim();

try {
  const source = git('rev-parse', '--short', 'HEAD');
  const live = git('ls-remote', 'origin', 'refs/heads/gh-pages').split('\t')[0];
  if (live) git('fetch', '--quiet', 'origin', 'gh-pages');
  git('-c', 'core.autocrlf=false', '--work-tree=dist', 'add', '--all', '--force', '.');
  const tree = git('write-tree');
  if (live && git('rev-parse', `${live}^{tree}`) === tree) {
    console.log('The site is already up to date.');
  } else {
    const commit = git('commit-tree', tree, ...(live ? ['-p', live] : []), '-m', `Publish the site from ${source}`);
    git('push', '--quiet', 'origin', `${commit}:refs/heads/gh-pages`);
    console.log(`Published ${source}. The site updates in about a minute.`);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
