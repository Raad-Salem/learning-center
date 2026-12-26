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

/** The program frozen just before one line runs. Line 0 is the end of the program. */
export interface Step {
  line: number;
  place: string;
  vars: [name: string, value: string][];
  /** Lines printed so far. */
  logs: number;
}

export const STEP_LIMIT = 300;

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
  /** Given to watch the program line by line. JavaScript and Python only. */
  onStep?: (step: Step) => void;
  /** Called while an engine downloads what it needs. */
  onStatus?: (message: string) => void;
}

export interface RunResult {
  error?: { message: string; line?: number };
  tests: TestResult[];
  tables?: ResultTable[];
}

export type Engine = (request: RunRequest) => Promise<RunResult>;
