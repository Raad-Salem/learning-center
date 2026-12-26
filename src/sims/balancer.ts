export type Algorithm = 'round-robin' | 'weighted' | 'least-connections' | 'ip-hash';

export interface Server {
  id: number;
  weight: number;
  healthy: boolean;
  active: number;
  served: number;
}

export interface Balancer {
  servers: Server[];
  turn: number;
}

const hash = (text: string) => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

/** Picks the server for one request, or undefined when none is healthy. */
export function pick({ servers, turn }: Balancer, algorithm: Algorithm, clientIp: string): Server | undefined {
  const pool = servers.filter((s) => s.healthy);
  if (!pool.length) return undefined;
  if (algorithm === 'round-robin') return pool[turn % pool.length];
  if (algorithm === 'ip-hash') return pool[hash(clientIp) % pool.length];
  if (algorithm === 'least-connections') return pool.reduce((best, s) => (s.active < best.active ? s : best));
  const slots = pool.flatMap((s) => Array.from({ length: s.weight }, () => s));
  return slots[turn % slots.length];
}
