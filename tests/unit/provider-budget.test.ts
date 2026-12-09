import { afterEach, expect, it, vi } from "vitest";
import { callWithProviderFallback } from "@/engine/providers/router";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("does not start another provider or NVIDIA model after the shared budget is spent", async () => {
  vi.stubEnv("NVIDIA_API_KEY", "test-nim");
  vi.stubEnv("OPENROUTER_API_KEY", "test-openrouter");

  let now = 1000;
  vi.spyOn(Date, "now").mockImplementation(() => now);
  const fetchMock = vi.fn(async () => {
    now += 500;
    return new Response(null, { status: 503 });
  });
  vi.stubGlobal("fetch", fetchMock);

  const result = await callWithProviderFallback({
    role: "primary",
    system: "Return JSON",
    user: "Test generation",
    preferredProviderOrder: ["nvidia-nim", "openrouter"],
    timeoutMs: 1000,
    budgetMs: 500,
  });

  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(result.attempts.map((attempt) => attempt.provider)).toEqual(["nvidia-nim"]);
  expect(result.provider).toBe("fallback");
});
