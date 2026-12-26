const e=`https://cdn.jsdelivr.net/npm/pyodide@314.0.8/`;let t;async function n(){let{loadPyodide:t}=await import(
/* @vite-ignore */
`${e}pyodide.mjs`),n=await t({indexURL:e});return n.globals.set(`_lc_log`,(e,t)=>self.postMessage({type:`log`,level:e,text:t})),n.runPython(`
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

def _lc_input(prompt=""):
    raise RuntimeError("input() تحتاج Terminal حقيقي. جرّبها على جهازك، وهنا ضع القيمة في متغير.")

def _lc_run(code, check, setup):
    out, err = _LcStream("log"), _LcStream("error")
    old = sys.stdout, sys.stderr, builtins.input
    sys.stdout, sys.stderr, builtins.input = out, err, _lc_input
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
`),n}self.onmessage=async({data:e})=>{let r;try{r=await(t??=n())}catch{return self.postMessage({type:`failed`})}try{self.postMessage({type:`ready`});let t=r.globals.get(`_lc_run`)(e.code,e.check,e.setup),[n,i,a]=t.toJs();t.destroy(),self.postMessage({type:`done`,error:n?{message:n,line:i??void 0}:void 0,tests:a.map(([e,t,n])=>({name:e,ok:t,message:n??void 0}))})}catch(e){self.postMessage({type:`done`,error:{message:`تعذّر تشغيل Python: ${e.message}`},tests:[]})}};