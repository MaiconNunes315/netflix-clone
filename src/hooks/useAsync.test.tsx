import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAsync } from "./useAsync";

describe("useAsync", () => {
  it("começa em loading e termina em success", async () => {
    const { result } = renderHook(() => useAsync(async () => 42));
    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("success"));
    expect(result.current.data).toBe(42);
  });

  it("expõe o erro e permite tentar de novo", async () => {
    const fn = vi.fn().mockRejectedValueOnce(new Error("falhou")).mockResolvedValueOnce("ok");
    const { result } = renderHook(() => useAsync(fn));
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.error?.message).toBe("falhou");

    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe("success"));
    expect(result.current.data).toBe("ok");
  });

  it("aborta a requisição ao desmontar", async () => {
    let signal: AbortSignal | undefined;
    const { unmount } = renderHook(() =>
      useAsync((s) => {
        signal = s;
        return new Promise(() => {});
      }),
    );
    unmount();
    expect(signal?.aborted).toBe(true);
  });
});
