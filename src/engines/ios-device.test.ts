import { describe, expect, it } from 'vitest';
import { IosSession } from './ios-device.ts';

function router(...commands: string[]) {
  const session = new IosSession('router');
  const output = commands.map((command) => session.execute(command));
  return { session, output, last: output.at(-1)! };
}

describe('IosSession', () => {
  it('moves through modes and shows them in the prompt', () => {
    const { session } = router();
    const prompts = ['enable', 'conf t', 'int g0/0', 'int g0/0.10', 'exit', 'end'].map((command) => {
      session.execute(command);
      return session.prompt;
    });
    expect(prompts).toEqual(['Router#', 'Router(config)#', 'Router(config-if)#', 'Router(config-subif)#', 'Router(config)#', 'Router#']);
  });

  it('accepts abbreviations and rejects ambiguous or unknown ones', () => {
    expect(router('en', 'sh ip int br').last).toContain('GigabitEthernet0/0');
    expect(router('en', 'sh ip').last).toBe('% Incomplete command.');
    expect(router('en', 'banana').last).toContain('% Invalid input');
    expect(router('en', 'co').last).toBe('% Incomplete command.');
  });

  it('keeps privileged commands out of user mode', () => {
    expect(router('configure terminal').last).toContain('% Invalid input');
    expect(router('show running-config').last).toContain('% Invalid input');
  });

  it('refuses network addresses, bad masks and overlapping subnets', () => {
    const setup = ['en', 'conf t', 'int g0/0'];
    expect(router(...setup, 'ip address 192.168.1.0 255.255.255.0').last).toBe('Bad mask /24 for address 192.168.1.0');
    expect(router(...setup, 'ip address 192.168.1.1 255.0.255.0').last).toContain('% Invalid input');
    expect(router(...setup, 'ip address 192.168.1.1 255.255.255.0', 'int g0/1', 'ip address 192.168.1.9 255.255.255.0').last).toContain('overlaps');
  });

  it('runs global commands and "do" from a sub-mode', () => {
    const { session, last } = router('en', 'conf t', 'int g0/0', 'hostname R1', 'do show version');
    expect(session.device.hostname).toBe('R1');
    expect(last).toContain('R1 uptime');
  });

  it('routes pings only over ports that are up', () => {
    const base = ['en', 'conf t', 'int g0/1', 'ip address 10.0.0.1 255.255.255.252'];
    expect(router(...base, 'do ping 10.0.0.2').last).toContain('0 percent');
    expect(router(...base, 'no shut', 'do ping 10.0.0.2').last).toContain('100 percent');
    expect(router(...base, 'no shut', 'do ping 192.168.2.1').last).toContain('0 percent');
    expect(router(...base, 'no shut', 'ip route 192.168.2.0 255.255.255.0 10.0.0.2', 'do ping 192.168.2.1').last).toContain('100 percent');
  });

  it('marks the configuration unsaved after a later change', () => {
    const { session } = router('en', 'conf t', 'hostname R1', 'do copy run start');
    expect(session.device.saved).toBe(true);
    session.execute('int g0/0');
    session.execute('no shutdown');
    expect(session.device.saved).toBe(false);
  });

  it('lists the next words for "?"', () => {
    expect(router('en', 'show ?').last).toMatch(/ip\s+.*[\s\S]*running-config/);
    expect(router('?').last).toContain('enable');
  });
});
