import { describe, expect, it } from 'vitest';
import { type Algorithm, type Server, pick } from './balancer.ts';
import { subnetOf } from './subnet.ts';

describe('subnetOf', () => {
  it.each([
    ['192.168.1.77', 27, ['192.168.1.64', '255.255.255.224', '192.168.1.95', '192.168.1.65', '192.168.1.94', 30]],
    ['10.5.12.130', 25, ['10.5.12.128', '255.255.255.128', '10.5.12.255', '10.5.12.129', '10.5.12.254', 126]],
    ['172.16.7.200', 22, ['172.16.4.0', '255.255.252.0', '172.16.7.255', '172.16.4.1', '172.16.7.254', 1022]],
    ['203.0.113.1', 30, ['203.0.113.0', '255.255.255.252', '203.0.113.3', '203.0.113.1', '203.0.113.2', 2]],
    ['10.0.0.1', 31, ['10.0.0.0', '255.255.255.254', '10.0.0.1', '10.0.0.0', '10.0.0.1', 2]],
  ])('%s/%i', (ip, prefix, [network, mask, broadcast, first, last, hosts]) => {
    expect(subnetOf(ip, prefix)).toEqual({ network, mask, broadcast, first, last, hosts });
  });
});

describe('pick', () => {
  const servers = (...active: number[]): Server[] => active.map((n, i) => ({ id: i + 1, weight: 3 - i, healthy: true, active: n, served: 0 }));
  const ids = (list: Server[], algorithm: Algorithm, turns: number) =>
    Array.from({ length: turns }, (_, turn) => pick({ servers: list, turn }, algorithm, '10.0.0.4')?.id);

  it('takes turns, follows weights and prefers idle servers', () => {
    expect(ids(servers(0, 0, 0), 'round-robin', 4)).toEqual([1, 2, 3, 1]);
    expect(ids(servers(0, 0, 0), 'weighted', 6)).toEqual([1, 1, 1, 2, 2, 3]);
    expect(ids(servers(4, 1, 2), 'least-connections', 1)).toEqual([2]);
  });

  it('keeps one client on one server', () => {
    expect(new Set(ids(servers(0, 0, 0), 'ip-hash', 9)).size).toBe(1);
  });

  it('skips servers that are down', () => {
    const list = servers(0, 0, 0);
    list[0]!.healthy = false;
    expect(ids(list, 'round-robin', 3)).toEqual([2, 3, 2]);
    for (const server of list) server.healthy = false;
    expect(ids(list, 'round-robin', 1)).toEqual([undefined]);
  });
});
