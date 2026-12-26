export interface Subnet {
  network: string;
  mask: string;
  broadcast: string;
  first: string;
  last: string;
  hosts: number;
}

export const toInt = (ip: string) => ip.split('.').reduce((sum, part) => sum * 256 + Number(part), 0);
export const toIp = (n: number) => [24, 16, 8, 0].map((shift) => Math.floor(n / 2 ** shift) % 256).join('.');

export function subnetOf(ip: string, prefix: number): Subnet {
  const size = 2 ** (32 - prefix);
  const network = Math.floor(toInt(ip) / size) * size;
  const broadcast = network + size - 1;
  // /31 links use both addresses and /32 is a single host.
  const usable = prefix < 31 ? 1 : 0;
  return {
    network: toIp(network),
    mask: toIp(2 ** 32 - size),
    broadcast: toIp(broadcast),
    first: toIp(network + usable),
    last: toIp(broadcast - usable),
    hosts: prefix < 31 ? size - 2 : size,
  };
}
