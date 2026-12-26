import ts from 'typescript';
import libs from 'virtual:ts-libs';

const ENV = `
declare const console: Record<'log' | 'info' | 'warn' | 'error' | 'debug' | 'table', (...data: unknown[]) => void>;
declare function setTimeout(run: (...args: any[]) => void, ms?: number, ...args: any[]): number;
declare function clearTimeout(id?: number): void;
declare function setInterval(run: (...args: any[]) => void, ms?: number, ...args: any[]): number;
declare function clearInterval(id?: number): void;
declare function structuredClone<T>(value: T): T;
interface Response { ok: boolean; status: number; json(): Promise<any>; text(): Promise<string> }
declare function fetch(url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }): Promise<Response>;
`;

const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2023,
  module: ts.ModuleKind.ESNext,
  lib: ['lib.es2023.d.ts'],
  strict: true,
  noUncheckedIndexedAccess: true,
  noEmitOnError: false,
  types: [],
  moduleDetection: ts.ModuleDetectionKind.Force,
};

const parsed = new Map<string, ts.SourceFile>();

function diagnose(code: string): { message: string; line: number }[] {
  const files: Record<string, string> = { '/main.ts': code, '/env.d.ts': ENV };
  const host: ts.CompilerHost = {
    getSourceFile(name, target) {
      if (name === '/main.ts') return ts.createSourceFile(name, code, target, true);
      const text = files[name] ?? libs[name.split('/').pop()!];
      if (text === undefined) return undefined;
      if (!parsed.has(name)) parsed.set(name, ts.createSourceFile(name, text, target));
      return parsed.get(name);
    },
    getDefaultLibFileName: () => '/lib.es2023.d.ts',
    getDefaultLibLocation: () => '/',
    writeFile: () => {},
    getCurrentDirectory: () => '/',
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
    fileExists: (name) => name in files || name.split('/').pop()! in libs,
    readFile: (name) => files[name] ?? libs[name.split('/').pop()!],
  };
  const program = ts.createProgram(['/env.d.ts', '/main.ts'], options, host);
  const main = program.getSourceFile('/main.ts')!;
  return [...program.getSyntacticDiagnostics(main), ...program.getSemanticDiagnostics(main)].map((d) => ({
    message: `TS${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`,
    line: main.getLineAndCharacterOfPosition(d.start ?? 0).line + 1,
  }));
}

self.onmessage = ({ data }: MessageEvent<{ code: string; probes: string[] }>) => {
  const errors = diagnose(data.code);
  const js = ts.transpileModule(data.code, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext } }).outputText;
  // Each probe asks "would the compiler accept this line after the learner's code?"
  const probes = data.probes.map((probe) => diagnose(`${data.code}\n;${probe}`).length <= errors.length);
  self.postMessage({ errors, js: js.replace(/^export \{\};?\s*$/m, ''), probes });
};
