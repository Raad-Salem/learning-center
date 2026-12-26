var e=`// Shared by every place that runs learner JavaScript (worker and iframes).
// Loaded as text and injected before the learner's code, so it must stay dependency-free.
(() => {
  const post = globalThis.__lcPost;

  const inspect = (value, depth = 0, seen = []) => {
    if (typeof value === 'string') return depth === 0 ? value : JSON.stringify(value);
    if (typeof value === 'bigint') return \`\${value}n\`;
    if (typeof value === 'function') {
      const source = Function.prototype.toString.call(value);
      return source.startsWith('class') ? \`[class \${value.name}]\` : \`[Function: \${value.name || 'anonymous'}]\`;
    }
    if (typeof value === 'symbol') return value.toString();
    if (value === null || typeof value !== 'object') return Object.is(value, -0) ? '-0' : String(value);
    if (seen.includes(value)) return '[Circular]';
    if (value instanceof Error) return \`\${value.name}: \${value.message}\`;
    if (value instanceof Date) return Number.isNaN(+value) ? 'Invalid Date' : value.toISOString();
    if (value instanceof RegExp) return String(value);
    if (value instanceof Promise) return 'Promise {}';
    if (typeof Element !== 'undefined' && value instanceof Element) return value.outerHTML;
    if (typeof Event !== 'undefined' && value instanceof Event) return \`[Event: \${value.type}]\`;
    const next = (v) => inspect(v, depth + 1, [...seen, value]);
    const wrap = (open, items, close) => {
      if (!items.length) return open.trim() + close.trim();
      const flat = \`\${open}\${items.join(', ')}\${close}\`;
      if (flat.length <= 76 && !flat.includes('\\n')) return flat;
      const pad = '  '.repeat(depth + 1);
      return \`\${open.trimEnd()}\\n\${items.map((i) => pad + i).join(',\\n')}\\n\${'  '.repeat(depth)}\${close.trimStart()}\`;
    };
    if (Array.isArray(value)) return wrap('[', Array.from(value, next), ']');
    if (value instanceof Set) return wrap(\`Set(\${value.size}) { \`, [...value].map(next), ' }');
    if (value instanceof Map) return wrap(\`Map(\${value.size}) { \`, [...value].map(([k, v]) => \`\${next(k)} => \${next(v)}\`), ' }');
    const name = value.constructor && value.constructor !== Object ? \`\${value.constructor.name} \` : '';
    const entries = Object.entries(value).map(([k, v]) => \`\${/^[\\w$]+$/.test(k) ? k : JSON.stringify(k)}: \${next(v)}\`);
    return wrap(\`\${name}{ \`, entries, ' }');
  };

  const same = (a, b) => {
    if (Object.is(a, b)) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (a instanceof Date && b instanceof Date) return +a === +b;
    if (a instanceof Set && b instanceof Set) return same([...a], [...b]);
    if (a instanceof Map && b instanceof Map) return same([...a], [...b]);
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));
  };

  const logs = [];
  for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
    const original = console[level].bind(console);
    console[level] = (...args) => {
      const text = args.map((a) => inspect(a)).join(' ');
      if (level !== 'error' && level !== 'warn') logs.push(text);
      post({ type: 'log', level: level === 'debug' ? 'log' : level, text });
      original(...args);
    };
  }
  console.table = (data) => console.log(data);

  const queue = [];
  const api = {
    logs,
    /** Registers a check. It passes on true, and a returned string is shown as the reason it failed. */
    test: (name, run) => queue.push({ name, run }),
    equal: (actual, expected) =>
      same(actual, expected) || \`المتوقَّع \${inspect(expected, 1)} والنتيجة \${inspect(actual, 1)}\`,
    wait: (ms) => new Promise((done) => setTimeout(done, ms)),
    inspect,
  };

  const describe = (error) => (error instanceof Error ? \`\${error.name}: \${error.message}\` : inspect(error));

  globalThis.__lc = api;
  globalThis.__lcDescribe = describe;
  globalThis.__lcRunTests = async () => {
    const results = [];
    for (const { name, run } of queue) {
      try {
        const value = await run();
        if (value === true) results.push({ name, ok: true });
        else results.push({ name, ok: false, message: typeof value === 'string' ? value : undefined });
      } catch (error) {
        results.push({ name, ok: false, message: describe(error) });
      }
    }
    return results;
  };
})();
`;export{e as t};