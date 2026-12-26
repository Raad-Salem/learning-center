export interface LogLine {
  level: 'log' | 'info' | 'warn' | 'error';
  text: string;
}

export interface TestResult {
  name: string;
  ok: boolean;
  message?: string;
}

export interface ResultTable {
  columns: string[];
  rows: string[][];
}

export interface RunRequest {
  code: string;
  setup: string;
  /** Empty for a plain run. */
  check: string;
  /** The reference answer. Only the SQL engine compares against it. */
  solution: string;
  /** Where visual engines draw. Omit it to run off screen. */
  host?: HTMLElement;
  onLog?: (line: LogLine) => void;
  /** What the user will type, one line for each input() or prompt(). */
  typed?: string[];
  /** Called while an engine downloads what it needs. */
  onStatus?: (message: string) => void;
}

export interface RunResult {
  error?: { message: string; line?: number };
  tests: TestResult[];
  tables?: ResultTable[];
}

export type Engine = (request: RunRequest) => Promise<RunResult>;
