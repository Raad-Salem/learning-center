import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { parseLesson } from '../src/content/parse.ts';
import type { TrackMeta } from '../src/content/types.ts';

const ID = 'virtual:catalog';

/** Reads content/ and returns every track with its lesson metadata, in order. */
export function readCatalog(root: string): TrackMeta[] {
  const dir = resolve(root, 'content');
  const tracks = JSON.parse(readFileSync(join(dir, 'tracks.json'), 'utf8')) as Omit<TrackMeta, 'lessons'>[];
  return tracks.map((track) => ({
    ...track,
    lessons: readdirSync(join(dir, track.id))
      .filter((file) => /^\d+-.+\.md$/.test(file))
      .sort()
      .map((file) => {
        const id = file.replace(/^\d+-/, '').replace(/\.md$/, '');
        const { blocks: _blocks, ...meta } = parseLesson(readFileSync(join(dir, track.id, file), 'utf8'), track.id, id);
        return meta;
      }),
  }));
}

/** Exposes lesson titles and activity ids without shipping every lesson body up front. */
export function contentPlugin(): Plugin {
  let root = '';
  return {
    name: 'learning-center:content',
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      return id === ID ? `\0${ID}` : undefined;
    },
    load(id) {
      if (id !== `\0${ID}`) return;
      return `export const tracks = ${JSON.stringify(readCatalog(root))};`;
    },
    handleHotUpdate({ file, server }) {
      if (!file.replaceAll('\\', '/').includes('/content/')) return;
      const module = server.moduleGraph.getModuleById(`\0${ID}`);
      if (module) server.moduleGraph.invalidateModule(module);
      server.ws.send({ type: 'full-reload' });
      return [];
    },
  };
}
