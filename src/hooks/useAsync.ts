import { useCallback, useEffect, useRef, useState } from "react";

export type AsyncState<T> =
  | { status: "loading"; data: undefined; error: undefined }
  | { status: "success"; data: T; error: undefined }
  | { status: "error"; data: undefined; error: Error };

/**
 * Executa uma função assíncrona com estados explícitos de loading/erro,
 * cancelamento via AbortController e `retry()`.
 * `fn` é lido por ref: passe dependências em `deps` para reexecutar.
 */
export function useAsync<T>(fn: (signal: AbortSignal) => Promise<T>, deps: readonly unknown[] = []) {
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<AsyncState<T>>({ status: "loading", data: undefined, error: undefined });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading", data: undefined, error: undefined });
    fnRef.current(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ status: "success", data, error: undefined });
      },
      (err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", data: undefined, error: err instanceof Error ? err : new Error(String(err)) });
      },
    );
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, ...deps]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
