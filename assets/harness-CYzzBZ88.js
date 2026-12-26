var e=`// Shared by every place that runs learner JavaScript (worker and iframes).\r
// Loaded as text and injected before the learner's code, so it must stay dependency-free.\r
(() => {\r
  const post = (message) => globalThis.__lcPost(message);\r
\r
  const inspect = (value, depth = 0, seen = []) => {\r
    if (typeof value === 'string') return depth === 0 ? value : JSON.stringify(value);\r
    if (typeof value === 'bigint') return \`\${value}n\`;\r
    if (typeof value === 'function') {\r
      const source = Function.prototype.toString.call(value);\r
      return source.startsWith('class') ? \`[class \${value.name}]\` : \`[Function: \${value.name || 'anonymous'}]\`;\r
    }\r
    if (typeof value === 'symbol') return value.toString();\r
    if (value === null || typeof value !== 'object') return Object.is(value, -0) ? '-0' : String(value);\r
    if (seen.includes(value)) return '[Circular]';\r
    if (value instanceof Error) return \`\${value.name}: \${value.message}\`;\r
    if (value instanceof Date) return Number.isNaN(+value) ? 'Invalid Date' : value.toISOString();\r
    if (value instanceof RegExp) return String(value);\r
    if (value instanceof Promise) return 'Promise {}';\r
    if (typeof Element !== 'undefined' && value instanceof Element) return value.outerHTML;\r
    if (typeof Event !== 'undefined' && value instanceof Event) return \`[Event: \${value.type}]\`;\r
    const next = (v) => inspect(v, depth + 1, [...seen, value]);\r
    const wrap = (open, items, close) => {\r
      if (!items.length) return open.trim() + close.trim();\r
      const flat = \`\${open}\${items.join(', ')}\${close}\`;\r
      if (flat.length <= 76 && !flat.includes('\\n')) return flat;\r
      const pad = '  '.repeat(depth + 1);\r
      return \`\${open.trimEnd()}\\n\${items.map((i) => pad + i).join(',\\n')}\\n\${'  '.repeat(depth)}\${close.trimStart()}\`;\r
    };\r
    if (Array.isArray(value)) return wrap('[', Array.from(value, next), ']');\r
    if (value instanceof Set) return wrap(\`Set(\${value.size}) { \`, [...value].map(next), ' }');\r
    if (value instanceof Map) return wrap(\`Map(\${value.size}) { \`, [...value].map(([k, v]) => \`\${next(k)} => \${next(v)}\`), ' }');\r
    const name = value.constructor && value.constructor !== Object ? \`\${value.constructor.name} \` : '';\r
    const entries = Object.entries(value).map(([k, v]) => \`\${/^[\\w$]+$/.test(k) ? k : JSON.stringify(k)}: \${next(v)}\`);\r
    return wrap(\`\${name}{ \`, entries, ' }');\r
  };\r
\r
  const same = (a, b) => {\r
    if (Object.is(a, b)) return true;\r
    if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;\r
    if (Array.isArray(a) !== Array.isArray(b)) return false;\r
    if (a instanceof Date && b instanceof Date) return +a === +b;\r
    if (a instanceof Set && b instanceof Set) return same([...a], [...b]);\r
    if (a instanceof Map && b instanceof Map) return same([...a], [...b]);\r
    const keys = Object.keys(a);\r
    return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));\r
  };\r
\r
  const logs = [];\r
  for (const level of ['log', 'info', 'warn', 'error', 'debug']) {\r
    const original = console[level].bind(console);\r
    console[level] = (...args) => {\r
      const text = args.map((a) => inspect(a)).join(' ');\r
      if (level !== 'error' && level !== 'warn') logs.push(text);\r
      post({ type: 'log', level: level === 'debug' ? 'log' : level, text });\r
      original(...args);\r
    };\r
  }\r
  console.table = (data) => console.log(data);\r
\r
  const queue = [];\r
  const api = {\r
    logs,\r
    /** Registers a check. It passes on true, and a returned string is shown as the reason it failed. */\r
    test: (name, run) => queue.push({ name, run }),\r
    equal: (actual, expected) =>\r
      same(actual, expected) || \`المتوقَّع \${inspect(expected, 1)} والنتيجة \${inspect(actual, 1)}\`,\r
    wait: (ms) => new Promise((done) => setTimeout(done, ms)),\r
    inspect,\r
  };\r
\r
  const describe = (error) => (error instanceof Error ? \`\${error.name}: \${error.message}\` : inspect(error));\r
\r
  globalThis.__lc = api;\r
  globalThis.__lcDescribe = describe;\r
  globalThis.__lcRunTests = async () => {\r
    const results = [];\r
    for (const { name, run } of queue) {\r
      try {\r
        const value = await run();\r
        if (value === true) results.push({ name, ok: true });\r
        else results.push({ name, ok: false, message: typeof value === 'string' ? value : undefined });\r
      } catch (error) {\r
        results.push({ name, ok: false, message: describe(error) });\r
      }\r
    }\r
    return results;\r
  };\r
})();\r
`;export{e as t};