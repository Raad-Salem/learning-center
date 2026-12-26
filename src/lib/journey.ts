import type { LessonMeta, TrackMeta } from '../content/types.ts';
import { findTrack, tracks } from './catalog.ts';

type Done = Record<string, true>;

export const total = tracks.reduce((sum, track) => sum + track.lessons.length, 0);

export const litOn = (track: TrackMeta, done: Done) => track.lessons.filter((l) => done[`${track.id}/${l.id}`]).length;

export const nextOf = (track: TrackMeta, done: Done) => track.lessons.find((l) => !done[`${track.id}/${l.id}`]);

/** Where to continue: the last opened lesson, or the next one on its line if that one is finished. */
export function resumeAt(done: Done, last: string | undefined): { track: TrackMeta; lesson: LessonMeta } | undefined {
  const [trackId, lessonId] = last?.split('/') ?? [];
  const track = findTrack(trackId);
  const lesson = track && (track.lessons.find((l) => l.id === lessonId && !done[last!]) ?? nextOf(track, done));
  return lesson && { track, lesson };
}
