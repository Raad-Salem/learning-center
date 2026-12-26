const HARNESS = `
import builtins, io, sys, traceback

class _LcStream(io.TextIOBase):
    def __init__(self, level):
        self.level, self.buffer_text, self.all = level, "", ""
    def writable(self): return True
    def write(self, text):
        self.all += text
        self.buffer_text += text
        while "\\n" in self.buffer_text:
            line, self.buffer_text = self.buffer_text.split("\\n", 1)
            _lc_log(self.level, line)
        return len(text)
    def finish(self):
        if self.buffer_text:
            _lc_log(self.level, self.buffer_text)
            self.buffer_text = ""

def _lc_input(typed):
    # The page cannot pause Python to ask, so the answers are written down before the run.
    answers = iter(typed)
    def ask(prompt=""):
        try: answer = next(answers)
        except StopIteration:
            raise EOFError("الكود سأل المستخدم سؤالًا، ولا يوجد جواب له في خانة «ماذا سيكتب المستخدم؟».") from None
        print(f"{prompt}{answer}")
        return answer
    return ask

def _lc_run(code, check, setup, typed):
    out, err = _LcStream("log"), _LcStream("error")
    old = sys.stdout, sys.stderr, builtins.input
    sys.stdout, sys.stderr, builtins.input = out, err, _lc_input(typed)
    results, scope = [], {"__name__": "__main__"}
    try:
        if setup: exec(compile(setup, "setup.py", "exec"), scope)
        try:
            exec(compile(code, "main.py", "exec"), scope)
        except BaseException as error:
            line = getattr(error, "lineno", None) if isinstance(error, SyntaxError) else None
            for frame in traceback.extract_tb(error.__traceback__):
                if frame.filename == "main.py": line = frame.lineno
            message = error.msg if isinstance(error, SyntaxError) else str(error)
            return [f"{type(error).__name__}: {message}", line, []]
        out.finish()
        if check:
            output = out.all
            tests = []
            helpers = dict(scope)
            helpers.update(
                output=output, source=code,
                test=lambda name, run: tests.append((name, run)),
                equal=lambda a, b: True if a == b else f"المتوقَّع {b!r} والنتيجة {a!r}",
            )
            exec(compile(check, "check.py", "exec"), helpers)
            for name, run in tests:
                try:
                    value = run()
                    results.append([name, value is True, value if isinstance(value, str) else None])
                except BaseException as error:
                    results.append([name, False, f"{type(error).__name__}: {error}"])
        return [None, None, results]
    finally:
        out.finish(); err.finish()
        sys.stdout, sys.stderr, builtins.input = old
`;

const BASE = 'https://cdn.jsdelivr.net/npm/pyodide@314.0.8/';

interface Pyodide {
  globals: { set(name: string, value: unknown): void; get(name: string): any };
  runPython(code: string): unknown;
  toPy(value: unknown): unknown;
}

let ready: Promise<Pyodide> | undefined;

async function load(): Promise<Pyodide> {
  const { loadPyodide } = await import(/* @vite-ignore */ `${BASE}pyodide.mjs`);
  const pyodide: Pyodide = await loadPyodide({ indexURL: BASE });
  pyodide.globals.set('_lc_log', (level: string, text: string) => self.postMessage({ type: 'log', level, text }));
  pyodide.runPython(HARNESS);
  return pyodide;
}

self.onmessage = async ({ data }: MessageEvent<{ code: string; check: string; setup: string; typed: string[] }>) => {
  let pyodide: Pyodide;
  try {
    pyodide = await (ready ??= load());
  } catch {
    // The page starts a fresh worker for the next try.
    return self.postMessage({ type: 'failed' });
  }
  try {
    self.postMessage({ type: 'ready' });
    const answer = pyodide.globals.get('_lc_run')(data.code, data.check, data.setup, pyodide.toPy(data.typed));
    const [message, line, tests] = answer.toJs();
    answer.destroy();
    self.postMessage({
      type: 'done',
      error: message ? { message, line: line ?? undefined } : undefined,
      tests: tests.map(([name, ok, why]: [string, boolean, string | undefined]) => ({ name, ok, message: why ?? undefined })),
    });
  } catch (error) {
    self.postMessage({ type: 'done', error: { message: `تعذّر تشغيل Python: ${(error as Error).message}` }, tests: [] });
  }
};
