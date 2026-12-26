import { useSyncExternalStore } from 'react';
import { dateKey } from './streak.ts';

const KEY = 'lc:progress';

interface Progress {
  /** "track/lesson" for every finished lesson. */
  done: Record<string, true>;
  /** "track/lesson#activity" for every solved activity. */
  solved: Record<string, true>;
  /** How many times a question was answered wrong and not yet fixed in review. */
  missed: Record<string, number>;
  /** The learner's last code for each exercise. */
  code: Record<string, string>;
  /** Local dates (YYYY-MM-DD) on which something was solved or finished. */
  days: string[];
  /** Last opened "track/lesson". */
  last?: string;
}

const empty = (): Progress => ({ done: {}, solved: {}, missed: {}, code: {}, days: [] });

function read(): Progress {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return empty();
  }
}

let state = read();
const listeners = new Set<() => void>();

function update(change: Partial<Progress>) {
  state = { ...state, ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private browsing can refuse storage. Progress then lasts until the tab closes.
  }
  for (const notify of listeners) notify();
}

addEventListener('storage', (event) => {
  if (event.key !== KEY) return;
  state = read();
  for (const notify of listeners) notify();
});

export function useProgress(): Progress {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => state,
  );
}

const without = <T,>(record: Record<string, T>, key: string) => {
  const { [key]: _removed, ...rest } = record;
  return rest;
};

/** Learning counts for today once something is solved or finished. Opening a page does not. */
const today = () => {
  const key = dateKey(new Date());
  return state.days.includes(key) ? state.days : [...state.days, key];
};

export const progress = {
  open: (lesson: string) => update({ last: lesson }),
  finish: (lesson: string) => update({ done: { ...state.done, [lesson]: true }, days: today() }),
  reopen: (lesson: string) => update({ done: without(state.done, lesson) }),
  solve: (activity: string) => update({ solved: { ...state.solved, [activity]: true }, missed: without(state.missed, activity), days: today() }),
  miss: (activity: string) => update({ missed: { ...state.missed, [activity]: (state.missed[activity] ?? 0) + 1 } }),
  saveCode: (activity: string, code: string) => update({ code: { ...state.code, [activity]: code } }),
  clearCode: (activity: string) => update({ code: without(state.code, activity) }),
  savedCode: (activity: string) => state.code[activity],
};
