export type CompilerEngineState = 'idle' | 'loading' | 'ready' | 'error';

export type CompilePhase = 'idle' | 'initializing' | 'compiling' | 'success' | 'error';

export type LogSeverity = 'error' | 'warning' | 'info';

export interface LogEntry {
  id: string;
  severity: LogSeverity;
  message: string;
  line?: number;
  detail?: string;
}

export interface CompileResult {
  jobId: string;
  success: boolean;
  pdf: Uint8Array | null;
  rawLog: string;
  durationMs: number;
  errorMessage?: string;
}

export interface InitWorkerMessage {
  type: 'init';
  wasmBaseUrl: string;
}

export interface CompileWorkerMessage {
  type: 'compile';
  jobId: string;
  source: string;
  mainFile?: string;
}

export type WorkerRequestMessage = InitWorkerMessage | CompileWorkerMessage;

export interface WorkerProgressMessage {
  type: 'progress';
  stage: 'loading-wasm' | 'loading-texmf' | 'initializing' | 'ready' | 'compiling';
  message: string;
  progress?: number;
  indeterminate?: boolean;
}

export interface WorkerReadyMessage {
  type: 'ready';
  message: string;
}

export interface WorkerCompileResultMessage {
  type: 'result';
  jobId: string;
  success: boolean;
  pdf: ArrayBuffer | null;
  rawLog: string;
  durationMs: number;
  errorMessage?: string;
}

export interface WorkerErrorMessage {
  type: 'error';
  jobId?: string;
  message: string;
  rawLog?: string;
}

export type WorkerResponseMessage =
  | WorkerProgressMessage
  | WorkerReadyMessage
  | WorkerCompileResultMessage
  | WorkerErrorMessage;
