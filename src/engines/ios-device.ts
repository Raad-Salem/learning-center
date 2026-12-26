/**
 * A small Cisco IOS simulator covering what the CCNA lessons configure.
 * It accepts abbreviated commands the way real IOS does ("conf t", "int g0/1").
 */
export interface Interface {
  name: string;
  ip?: string;
  mask?: string;
  up: boolean;
  description?: string;
  mode?: 'access' | 'trunk';
  accessVlan: number;
  allowedVlans?: string;
  encapsulation?: number;
  nat?: 'inside' | 'outside';
  acl: { in?: string; out?: string };
  portSecurity: boolean;
}

export interface Route {
  network: string;
  mask: string;
  via: string;
}

export interface Device {
  kind: 'router' | 'switch';
  hostname: string;
  enableSecret?: string;
  banner?: string;
  domain?: string;
  gateway?: string;
  interfaces: Record<string, Interface>;
  vlans: Record<number, string>;
  routes: Route[];
  ospf: Record<number, { routerId?: string; networks: { network: string; wildcard: string; area: string }[] }>;
  dhcp: Record<string, { network?: string; mask?: string; router?: string; dns?: string }>;
  dhcpExcluded: string[];
  acls: Record<string, string[]>;
  nat: string[];
  users: Record<string, string>;
  lines: Record<string, { password?: string; login?: string; transport?: string }>;
  rsaKeys: boolean;
  saved: boolean;
}

type Mode = 'user' | 'exec' | 'config' | 'if' | 'vlan' | 'line' | 'ospf' | 'dhcp' | 'acl';

const PROMPT: Record<Mode, string> = {
  user: '>', exec: '#', config: '(config)#', if: '(config-if)#', vlan: '(config-vlan)#',
  line: '(config-line)#', ospf: '(config-router)#', dhcp: '(dhcp-config)#', acl: '(config-acl)#',
};

interface Command {
  modes: Mode[];
  /** Keywords, with <name> for a value and <name...> for the rest of the line. */
  pattern: string;
  help: string;
  run: (args: Record<string, string>, no: boolean) => string | void;
}

const IP = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
export const isIp = (text: string) => IP.exec(text)?.slice(1).every((n) => Number(n) <= 255) ?? false;
const toNumber = (ip: string) => ip.split('.').reduce((sum, n) => sum * 256 + Number(n), 0);
export const isMask = (text: string) => {
  if (!isIp(text)) return false;
  const flipped = 2 ** 32 - 1 - toNumber(text);
  return Number.isInteger(Math.log2(flipped + 1));
};
const prefix = (mask: string) => 32 - Math.log2(2 ** 32 - toNumber(mask));
const networkOf = (ip: string, mask: string) =>
  ip.split('.').map((n, i) => Number(n) & Number(mask.split('.')[i])).join('.');

const blankInterface = (name: string, up = false): Interface => ({ name, up, accessVlan: 1, acl: {}, portSecurity: false });

function createDevice(kind: Device['kind']): Device {
  const names = kind === 'router'
    ? ['GigabitEthernet0/0', 'GigabitEthernet0/1', 'GigabitEthernet0/2']
    : [...Array.from({ length: 8 }, (_, i) => `FastEthernet0/${i + 1}`), 'GigabitEthernet0/1', 'GigabitEthernet0/2'];
  return {
    kind,
    hostname: kind === 'router' ? 'Router' : 'Switch',
    // Router ports start shut down and switch ports start up, as on real hardware.
    interfaces: Object.fromEntries(names.map((name) => [name, blankInterface(name, kind === 'switch')])),
    vlans: { 1: 'default' },
    routes: [], ospf: {}, dhcp: {}, dhcpExcluded: [], acls: {}, nat: [], users: {}, lines: {},
    rsaKeys: false,
    saved: false,
  };
}

export class IosSession {
  device: Device;
  mode: Mode = 'user';
  private targets: string[] = [];
  private commands: Command[];

  constructor(kind: Device['kind'] = 'router') {
    this.device = createDevice(kind);
    this.commands = this.define();
  }

  get prompt(): string {
    const range = this.mode === 'if' && this.targets.length > 1 ? '(config-if-range)#' : undefined;
    const sub = this.mode === 'if' && this.targets[0]?.includes('.') ? '(config-subif)#' : undefined;
    return this.device.hostname + (range ?? sub ?? PROMPT[this.mode]);
  }

  /** Runs one line and returns what the device prints. */
  execute(input: string): string {
    const line = input.trim().replace(/\s+/g, ' ');
    if (!line || line.startsWith('!')) return '';
    if (line.endsWith('?')) return this.help(line.slice(0, -1));

    let words = line.split(' ');
    const isConfig = !['user', 'exec'].includes(this.mode);
    if (words[0]!.toLowerCase() === 'do') {
      if (!isConfig) return "% Invalid input detected at '^' marker.";
      return this.runIn('exec', words.slice(1));
    }
    const no = isConfig && words[0]!.toLowerCase() === 'no';
    if (no) words = words.slice(1);

    const local = this.match(this.mode, words);
    if (typeof local !== 'string') return local.command.run(local.args, no) ?? '';
    // Real IOS lets you type a global command from inside a sub-mode.
    if (isConfig && this.mode !== 'config') {
      const global = this.match('config', words);
      if (typeof global !== 'string') return global.command.run(global.args, no) ?? '';
    }
    return local;
  }

  private runIn(mode: Mode, words: string[]): string {
    const found = this.match(mode, words);
    return typeof found === 'string' ? found : (found.command.run(found.args, false) ?? '');
  }

  private match(mode: Mode, words: string[]): { command: Command; args: Record<string, string> } | string {
    const found: { command: Command; args: Record<string, string>; exact: number }[] = [];
    let incomplete = false;
    for (const command of this.commands) {
      if (!command.modes.includes(mode)) continue;
      const parts = command.pattern.split(' ');
      const args: Record<string, string> = {};
      let exact = 0;
      let ok = true;
      let used = 0;
      for (const part of parts) {
        const word = words[used];
        if (word === undefined) { ok = false; incomplete ||= used > 0; break; }
        const value = /^<(\w+)(\.\.\.)?>$/.exec(part);
        if (value?.[2]) { args[value[1]!] = words.slice(used).join(' '); used = words.length; break; }
        if (value) args[value[1]!] = word;
        else if (part === word.toLowerCase()) exact++;
        else if (!part.startsWith(word.toLowerCase())) { ok = false; break; }
        used++;
      }
      if (ok && used === words.length) found.push({ command, args, exact });
    }
    if (!found.length) return incomplete ? '% Incomplete command.' : "% Invalid input detected at '^' marker.";
    found.sort((a, b) => b.exact - a.exact);
    const [best, second] = found;
    const literal = (c: Command) => c.pattern.split(' ').filter((p) => !p.startsWith('<')).length;
    if (second && second.exact === best!.exact && literal(second.command) === literal(best!.command)) {
      return `% Ambiguous command:  "${words.join(' ')}"`;
    }
    if (second && second.exact === best!.exact && literal(second.command) > literal(best!.command)) return second;
    return best!;
  }

  private help(typed: string): string {
    const words = typed.trim() ? typed.trim().split(' ') : [];
    const partial = typed.endsWith(' ') || !words.length ? '' : words.pop()!;
    const next = new Map<string, string>();
    for (const command of this.commands) {
      if (!command.modes.includes(this.mode)) continue;
      const parts = command.pattern.split(' ');
      if (!words.every((word, i) => parts[i] && (parts[i]!.startsWith('<') || parts[i]!.startsWith(word.toLowerCase())))) continue;
      const part = parts[words.length];
      if (part?.startsWith(partial.toLowerCase()) && !next.has(part)) next.set(part, command.help);
    }
    if (!next.size) return '% Unrecognized command';
    return [...next].sort().map(([word, help]) => `  ${word.padEnd(18)}${help}`).join('\n');
  }

  private findInterface(text: string, create = false): string | undefined {
    const match = /^([a-z-]+)\s*([\d/]+)(\.\d+)?$/i.exec(text.trim());
    if (!match) return;
    const kind = match[1]!.toLowerCase();
    const names = Object.keys(this.device.interfaces);
    const base = names.find((n) => n.toLowerCase().startsWith(kind) && n.replace(/^\D+/, '') === match[2]);
    if (base && !match[3]) return base;
    if (base && match[3] && this.device.kind === 'router') {
      const name = base + match[3];
      if (create) this.device.interfaces[name] ??= blankInterface(name, true);
      return this.device.interfaces[name] ? name : undefined;
    }
    const virtual = 'vlan'.startsWith(kind) && kind.length > 1 ? 'Vlan' : 'loopback'.startsWith(kind) ? 'Loopback' : undefined;
    if (!virtual || match[2]!.includes('/')) return;
    const name = virtual + match[2];
    if (create) this.device.interfaces[name] ??= blankInterface(name, virtual === 'Loopback');
    return this.device.interfaces[name] ? name : undefined;
  }

  private each(change: (port: Interface) => string | void): string | void {
    for (const name of this.targets) {
      const problem = change(this.device.interfaces[name]!);
      if (problem) return problem;
    }
  }

  private enter(mode: Mode) {
    this.mode = mode;
    this.device.saved = false;
  }

  /** Networks the router reaches directly: ports that are up and have an address. */
  connected(): Interface[] {
    return Object.values(this.device.interfaces).filter((port) => {
      const parent = this.device.interfaces[port.name.split('.')[0]!];
      return port.up && parent?.up && port.ip && port.mask;
    });
  }

  private define(): Command[] {
    const d = () => this.device;
    const bad = "% Invalid input detected at '^' marker.";
    let ospfId = 0;
    let vlanIds: number[] = [];
    let lineName = '';
    let pool = '';
    let aclName = '';
    const config: Mode[] = ['config'];
    const port: Mode[] = ['if'];
    const all: Mode[] = ['config', 'if', 'vlan', 'line', 'ospf', 'dhcp', 'acl'];

    const openInterface = (text: string, no: boolean) => {
      if (no) {
        const name = this.findInterface(text);
        if (name && /Vlan|Loopback|\./.test(name)) delete d().interfaces[name];
        return;
      }
      const name = this.findInterface(text, true);
      if (!name) return bad;
      this.targets = [name];
      this.enter('if');
    };

    const addAcl = (name: string, rule: string) => {
      if (!/^(permit|deny)\s+\S+/.test(rule)) return bad;
      (d().acls[name] ??= []).push(rule);
      this.device.saved = false;
    };

    return [
      { modes: ['user'], pattern: 'enable', help: 'Turn on privileged commands', run: () => { this.mode = 'exec'; } },
      { modes: ['exec'], pattern: 'disable', help: 'Turn off privileged commands', run: () => { this.mode = 'user'; } },
      { modes: ['exec'], pattern: 'configure terminal', help: 'Enter configuration mode', run: () => { this.mode = 'config'; return 'Enter configuration commands, one per line.  End with CNTL/Z.'; } },
      { modes: ['user', 'exec'], pattern: 'exit', help: 'Exit from the EXEC', run: () => { this.mode = 'user'; } },
      { modes: all, pattern: 'exit', help: 'Exit from the current mode', run: () => { this.mode = this.mode === 'config' ? 'exec' : 'config'; } },
      { modes: all, pattern: 'end', help: 'Exit to privileged EXEC mode', run: () => { this.mode = 'exec'; } },
      { modes: ['exec'], pattern: 'copy running-config startup-config', help: 'Save the configuration', run: () => { d().saved = true; return 'Building configuration...\n[OK]'; } },
      { modes: ['exec'], pattern: 'write memory', help: 'Save the configuration', run: () => { d().saved = true; return 'Building configuration...\n[OK]'; } },
      { modes: ['user', 'exec'], pattern: 'ping <ip>', help: 'Send echo messages', run: ({ ip }) => this.ping(ip!) },
      { modes: ['exec'], pattern: 'show running-config', help: 'Current configuration', run: () => this.runningConfig() },
      { modes: ['user', 'exec'], pattern: 'show version', help: 'System hardware and software status', run: () => `Cisco IOS Software (Learning Center simulator)\n${d().hostname} uptime is 5 minutes\n${Object.keys(d().interfaces).length} interfaces` },
      { modes: ['user', 'exec'], pattern: 'show ip interface brief', help: 'Brief summary of IP status', run: () => this.showInterfaces() },
      { modes: ['user', 'exec'], pattern: 'show ip route', help: 'IP routing table', run: () => this.showRoutes() },
      { modes: ['user', 'exec'], pattern: 'show vlan brief', help: 'VTP all VLAN status in brief', run: () => this.showVlans() },
      { modes: ['user', 'exec'], pattern: 'show interfaces trunk', help: 'Show interface trunk information', run: () => this.showTrunks() },
      { modes: ['exec'], pattern: 'show access-lists', help: 'List access lists', run: () => Object.entries(d().acls).map(([name, rules]) => `${/^\d+$/.test(name) && Number(name) < 100 ? 'Standard' : 'Extended'} IP access list ${name}\n${rules.map((r, i) => `    ${(i + 1) * 10} ${r}`).join('\n')}`).join('\n') },

      { modes: config, pattern: 'hostname <name>', help: "Set system's network name", run: ({ name }, no) => { d().hostname = no ? (d().kind === 'router' ? 'Router' : 'Switch') : name!; } },
      { modes: config, pattern: 'enable secret <secret>', help: 'Assign the privileged level secret', run: ({ secret }, no) => { d().enableSecret = no ? undefined : secret; } },
      { modes: config, pattern: 'banner motd <text...>', help: 'Set Message of the Day banner', run: ({ text }) => { d().banner = text!.replace(/^(\S)(.*)\1$/, '$2').trim(); } },
      { modes: config, pattern: 'ip domain-name <name>', help: 'Define the default domain name', run: ({ name }) => { d().domain = name; } },
      { modes: config, pattern: 'ip domain name <name>', help: 'Define the default domain name', run: ({ name }) => { d().domain = name; } },
      { modes: config, pattern: 'ip default-gateway <ip>', help: 'Specify default gateway', run: ({ ip }) => { if (!isIp(ip!)) return bad; d().gateway = ip; } },
      { modes: config, pattern: 'username <name> secret <secret>', help: 'Establish User Name Authentication', run: ({ name, secret }) => { d().users[name!] = secret!; } },
      { modes: config, pattern: 'crypto key generate rsa', help: 'Generate RSA keys', run: () => {
        if (!d().domain) return '% Please define a domain-name first.';
        if (['Router', 'Switch'].includes(d().hostname)) return '% Please define a hostname other than ' + d().hostname + '.';
        d().rsaKeys = true;
        return `The name for the keys will be: ${d().hostname}.${d().domain}\n% Generating 2048 bit RSA keys, keys will be non-exportable...[OK]`;
      } },
      { modes: config, pattern: 'line <name...>', help: 'Configure a terminal line', run: ({ name }) => {
        const match = /^(con\w*|vty)\s+(\d+)(?:\s+(\d+))?$/i.exec(name!);
        if (!match) return bad;
        lineName = match[1]!.toLowerCase().startsWith('con') ? 'console 0' : `vty ${match[2]} ${match[3] ?? match[2]}`;
        d().lines[lineName] ??= {};
        this.enter('line');
      } },
      { modes: ['line'], pattern: 'password <password>', help: 'Set a password', run: ({ password }) => { d().lines[lineName]!.password = password; } },
      { modes: ['line'], pattern: 'login', help: 'Enable password checking', run: (_, no) => { d().lines[lineName]!.login = no ? undefined : 'password'; } },
      { modes: ['line'], pattern: 'login local', help: 'Local password checking', run: () => { d().lines[lineName]!.login = 'local'; } },
      { modes: ['line'], pattern: 'transport input <protocol>', help: 'Define which protocols to use', run: ({ protocol }) => { d().lines[lineName]!.transport = protocol!.toLowerCase(); } },

      { modes: [...config, 'if'], pattern: 'interface range <names...>', help: 'Select a range of interfaces', run: ({ names }) => {
        const match = /^([a-z]+)\s*(\d+\/)(\d+)\s*-\s*(\d+)$/i.exec(names!);
        if (!match) return bad;
        const found: string[] = [];
        for (let i = Number(match[3]); i <= Number(match[4]); i++) {
          const name = this.findInterface(`${match[1]}${match[2]}${i}`);
          if (!name) return bad;
          found.push(name);
        }
        this.targets = found;
        this.enter('if');
      } },
      { modes: [...config, 'if'], pattern: 'interface <name...>', help: 'Select an interface to configure', run: ({ name }, no) => openInterface(name!, no) },
      { modes: port, pattern: 'ip address <ip> <mask>', help: 'Set the IP address of an interface', run: ({ ip, mask }) => this.each((p) => {
        if (!isIp(ip!) || !isMask(mask!)) return bad;
        if (d().kind === 'switch' && !p.name.startsWith('Vlan')) return bad;
        if (networkOf(ip!, mask!) === ip && prefix(mask!) < 31) return `Bad mask /${prefix(mask!)} for address ${ip}`;
        const other = Object.values(d().interfaces).find((o) => o !== p && o.ip && o.mask && networkOf(o.ip, o.mask) === networkOf(ip!, o.mask));
        if (other) return `% ${networkOf(ip!, mask!)} overlaps with ${other.name}`;
        p.ip = ip; p.mask = mask;
      }) },
      { modes: port, pattern: 'ip address', help: 'Remove the IP address', run: (_, no) => (no ? this.each((p) => { p.ip = p.mask = undefined; }) : '% Incomplete command.') },
      { modes: port, pattern: 'shutdown', help: 'Shutdown the selected interface', run: (_, no) => { this.each((p) => { p.up = no; }); return no ? this.targets.map((n) => `%LINK-3-UPDOWN: Interface ${n}, changed state to up`).join('\n') : this.targets.map((n) => `%LINK-5-CHANGED: Interface ${n}, changed state to administratively down`).join('\n'); } },
      { modes: port, pattern: 'description <text...>', help: 'Interface specific description', run: ({ text }) => this.each((p) => { p.description = text; }) },
      { modes: port, pattern: 'switchport mode <mode>', help: 'Set trunking mode of the interface', run: ({ mode }) => this.each((p) => {
        const full = ['access', 'trunk'].find((m) => m.startsWith(mode!.toLowerCase())) as Interface['mode'];
        if (!full || d().kind !== 'switch') return bad;
        p.mode = full;
      }) },
      { modes: port, pattern: 'switchport access vlan <id>', help: 'Set VLAN when interface is in access mode', run: ({ id }) => {
        const vlan = Number(id);
        if (!(vlan >= 1 && vlan <= 4094) || d().kind !== 'switch') return bad;
        this.each((p) => { p.accessVlan = vlan; });
        if (!d().vlans[vlan]) { d().vlans[vlan] = `VLAN${String(vlan).padStart(4, '0')}`; return `% Access VLAN does not exist. Creating vlan ${vlan}`; }
      } },
      { modes: port, pattern: 'switchport trunk allowed vlan <list>', help: 'Set allowed VLANs on a trunk', run: ({ list }) => this.each((p) => { if (!/^[\d,-]+$/.test(list!)) return bad; p.allowedVlans = list; }) },
      { modes: port, pattern: 'switchport port-security', help: 'Security related command', run: (_, no) => this.each((p) => { if (!no && p.mode !== 'access') return `Command rejected: ${p.name} is a dynamic port.`; p.portSecurity = !no; }) },
      { modes: port, pattern: 'encapsulation dot1q <id>', help: 'IEEE 802.1Q Virtual LAN', run: ({ id }) => this.each((p) => { if (!p.name.includes('.')) return bad; p.encapsulation = Number(id); }) },
      { modes: port, pattern: 'ip nat inside', help: 'Inside interface for address translation', run: (_, no) => this.each((p) => { p.nat = no ? undefined : 'inside'; }) },
      { modes: port, pattern: 'ip nat outside', help: 'Outside interface for address translation', run: (_, no) => this.each((p) => { p.nat = no ? undefined : 'outside'; }) },
      { modes: port, pattern: 'ip access-group <acl> <direction>', help: 'Specify access control for packets', run: ({ acl, direction }, no) => this.each((p) => { if (direction !== 'in' && direction !== 'out') return bad; p.acl[direction] = no ? undefined : acl; }) },

      { modes: [...config, 'vlan'], pattern: 'vlan <ids>', help: 'VLAN commands', run: ({ ids }, no) => {
        if (d().kind !== 'switch' || !/^[\d,]+$/.test(ids!)) return bad;
        vlanIds = ids!.split(',').map(Number);
        if (vlanIds.some((id) => id < 1 || id > 4094)) return bad;
        if (no) { for (const id of vlanIds) if (id !== 1) delete d().vlans[id]; return; }
        for (const id of vlanIds) d().vlans[id] ??= `VLAN${String(id).padStart(4, '0')}`;
        this.enter('vlan');
      } },
      { modes: ['vlan'], pattern: 'name <name>', help: 'Ascii name of the VLAN', run: ({ name }) => { for (const id of vlanIds) d().vlans[id] = name!; } },

      { modes: config, pattern: 'ip route <network> <mask> <via>', help: 'Establish static routes', run: ({ network, mask, via }, no) => {
        if (d().kind !== 'router' || !isIp(network!) || !isIp(mask!) || !(mask === '0.0.0.0' || isMask(mask!))) return bad;
        const next = isIp(via!) ? via! : this.findInterface(via!);
        if (!next) return bad;
        if (networkOf(network!, mask!) !== network) return '%Inconsistent address and mask';
        d().routes = d().routes.filter((r) => !(r.network === network && r.mask === mask && r.via === next));
        if (!no) d().routes.push({ network: network!, mask: mask!, via: next });
      } },
      { modes: config, pattern: 'router ospf <id>', help: 'Open Shortest Path First (OSPF)', run: ({ id }, no) => {
        if (d().kind !== 'router' || !Number(id)) return bad;
        ospfId = Number(id);
        if (no) { delete d().ospf[ospfId]; return; }
        d().ospf[ospfId] ??= { networks: [] };
        this.enter('ospf');
      } },
      { modes: ['ospf'], pattern: 'router-id <ip>', help: 'router-id for this OSPF process', run: ({ ip }) => { if (!isIp(ip!)) return bad; d().ospf[ospfId]!.routerId = ip; } },
      { modes: ['ospf'], pattern: 'network <network> <wildcard> area <area>', help: 'Enable routing on an IP network', run: ({ network, wildcard, area }) => { if (!isIp(network!) || !isIp(wildcard!)) return bad; d().ospf[ospfId]!.networks.push({ network: network!, wildcard: wildcard!, area: area! }); } },

      { modes: config, pattern: 'ip dhcp excluded-address <range...>', help: 'Prevent DHCP from assigning certain addresses', run: ({ range }) => { if (!range!.split(' ').every(isIp)) return bad; d().dhcpExcluded.push(range!); } },
      { modes: config, pattern: 'ip dhcp pool <name>', help: 'Configure DHCP address pools', run: ({ name }) => { pool = name!; d().dhcp[pool] ??= {}; this.enter('dhcp'); } },
      { modes: ['dhcp'], pattern: 'network <network> <mask>', help: 'Network number and mask', run: ({ network, mask }) => { if (!isIp(network!) || !isMask(mask!)) return bad; Object.assign(d().dhcp[pool]!, { network, mask }); } },
      { modes: ['dhcp'], pattern: 'default-router <ip>', help: 'Default routers', run: ({ ip }) => { if (!isIp(ip!)) return bad; d().dhcp[pool]!.router = ip; } },
      { modes: ['dhcp'], pattern: 'dns-server <ip>', help: 'DNS servers', run: ({ ip }) => { if (!isIp(ip!)) return bad; d().dhcp[pool]!.dns = ip; } },

      { modes: config, pattern: 'access-list <id> <rule...>', help: 'Add an access list entry', run: ({ id, rule }, no) => { if (!/^\d+$/.test(id!)) return bad; if (no) { delete d().acls[id!]; return; } return addAcl(id!, rule!); } },
      { modes: config, pattern: 'ip access-list extended <name>', help: 'Named extended access list', run: ({ name }) => { aclName = name!; d().acls[aclName] ??= []; this.enter('acl'); } },
      { modes: config, pattern: 'ip access-list standard <name>', help: 'Named standard access list', run: ({ name }) => { aclName = name!; d().acls[aclName] ??= []; this.enter('acl'); } },
      { modes: ['acl'], pattern: 'permit <rule...>', help: 'Specify packets to forward', run: ({ rule }) => addAcl(aclName, `permit ${rule}`) },
      { modes: ['acl'], pattern: 'deny <rule...>', help: 'Specify packets to reject', run: ({ rule }) => addAcl(aclName, `deny ${rule}`) },
      { modes: config, pattern: 'ip nat inside source <rule...>', help: 'Source address translation', run: ({ rule }) => { d().nat.push(rule!); } },
    ];
  }

  private ping(ip: string): string {
    if (!isIp(ip)) return '% Unrecognized host or address, or protocol not running.';
    const direct = this.connected().some((p) => networkOf(p.ip!, p.mask!) === networkOf(ip, p.mask!));
    const routed = this.device.routes.some((r) => networkOf(ip, r.mask) === r.network && (!isIp(r.via) || this.connected().some((p) => networkOf(p.ip!, p.mask!) === networkOf(r.via, p.mask!))));
    const ok = direct || routed;
    return `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:\n${ok ? '!!!!!' : '.....'}\nSuccess rate is ${ok ? 100 : 0} percent (${ok ? 5 : 0}/5)`;
  }

  private showInterfaces(): string {
    const rows = Object.values(this.device.interfaces).map((p) =>
      `${p.name.padEnd(26)}${(p.ip ?? 'unassigned').padEnd(16)}YES ${(p.ip ? 'manual' : 'unset').padEnd(7)}${(p.up ? 'up' : 'administratively down').padEnd(22)}${p.up ? 'up' : 'down'}`);
    return ['Interface                 IP-Address      OK? Method Status                Protocol', ...rows].join('\n');
  }

  private showRoutes(): string {
    const lines = ['Codes: L - local, C - connected, S - static, O - OSPF', ''];
    const fallback = this.device.routes.find((r) => r.mask === '0.0.0.0');
    lines.push(fallback ? `Gateway of last resort is ${fallback.via} to network 0.0.0.0` : 'Gateway of last resort is not set', '');
    for (const p of this.connected()) {
      lines.push(`C        ${networkOf(p.ip!, p.mask!)}/${prefix(p.mask!)} is directly connected, ${p.name}`, `L        ${p.ip}/32 is directly connected, ${p.name}`);
    }
    for (const r of this.device.routes) lines.push(`S${r.mask === '0.0.0.0' ? '*' : ' '}       ${r.network}/${r.mask === '0.0.0.0' ? 0 : prefix(r.mask)} [1/0] via ${r.via}`);
    return lines.join('\n');
  }

  private showVlans(): string {
    if (this.device.kind !== 'switch') return "% Invalid input detected at '^' marker.";
    const short = (n: string) => n.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi');
    const rows = Object.entries(this.device.vlans).map(([id, name]) => {
      const ports = Object.values(this.device.interfaces).filter((p) => p.mode !== 'trunk' && /Ethernet/.test(p.name) && p.accessVlan === Number(id));
      return `${id.padEnd(5)}${name.padEnd(33)}active    ${ports.map((p) => short(p.name)).join(', ')}`;
    });
    return ['VLAN Name                             Status    Ports', '---- -------------------------------- --------- -------------------------------', ...rows].join('\n');
  }

  private showTrunks(): string {
    const trunks = Object.values(this.device.interfaces).filter((p) => p.mode === 'trunk' && p.up);
    if (!trunks.length) return '';
    return ['Port                      Mode     Encapsulation  Status     Vlans allowed', ...trunks.map((p) => `${p.name.padEnd(26)}on       802.1q         trunking   ${p.allowedVlans ?? '1-4094'}`)].join('\n');
  }

  private runningConfig(): string {
    const d = this.device;
    const out = ['Building configuration...', '', `hostname ${d.hostname}`];
    if (d.enableSecret) out.push('enable secret 9 $9$hidden');
    if (d.domain) out.push(`ip domain-name ${d.domain}`);
    for (const name of Object.keys(d.users)) out.push(`username ${name} secret 9 $9$hidden`);
    for (const range of d.dhcpExcluded) out.push(`ip dhcp excluded-address ${range}`);
    for (const [name, p] of Object.entries(d.dhcp)) {
      out.push('!', `ip dhcp pool ${name}`);
      if (p.network) out.push(` network ${p.network} ${p.mask}`);
      if (p.router) out.push(` default-router ${p.router}`);
      if (p.dns) out.push(` dns-server ${p.dns}`);
    }
    for (const [id, name] of Object.entries(d.vlans)) if (id !== '1') out.push('!', `vlan ${id}`, ` name ${name}`);
    for (const p of Object.values(d.interfaces)) {
      out.push('!', `interface ${p.name}`);
      if (p.description) out.push(` description ${p.description}`);
      if (p.encapsulation) out.push(` encapsulation dot1Q ${p.encapsulation}`);
      if (p.mode === 'access') out.push(` switchport access vlan ${p.accessVlan}`);
      if (p.mode === 'trunk' && p.allowedVlans) out.push(` switchport trunk allowed vlan ${p.allowedVlans}`);
      if (p.mode) out.push(` switchport mode ${p.mode}`);
      if (p.portSecurity) out.push(' switchport port-security');
      if (p.ip) out.push(` ip address ${p.ip} ${p.mask}`);
      if (p.nat) out.push(` ip nat ${p.nat}`);
      for (const way of ['in', 'out'] as const) if (p.acl[way]) out.push(` ip access-group ${p.acl[way]} ${way}`);
      if (!p.up) out.push(' shutdown');
    }
    for (const [id, process] of Object.entries(d.ospf)) {
      out.push('!', `router ospf ${id}`);
      if (process.routerId) out.push(` router-id ${process.routerId}`);
      for (const n of process.networks) out.push(` network ${n.network} ${n.wildcard} area ${n.area}`);
    }
    for (const rule of d.nat) out.push(`ip nat inside source ${rule}`);
    for (const r of d.routes) out.push(`ip route ${r.network} ${r.mask} ${r.via}`);
    for (const [name, rules] of Object.entries(d.acls)) {
      if (/^\d+$/.test(name)) for (const rule of rules) out.push(`access-list ${name} ${rule}`);
      else out.push(`ip access-list extended ${name}`, ...rules.map((rule) => ` ${rule}`));
    }
    for (const [name, l] of Object.entries(d.lines)) {
      out.push('!', `line ${name}`);
      if (l.password) out.push(` password ${l.password}`);
      if (l.login) out.push(l.login === 'local' ? ' login local' : ' login');
      if (l.transport) out.push(` transport input ${l.transport}`);
    }
    out.push('!', 'end');
    return out.join('\n');
  }
}
