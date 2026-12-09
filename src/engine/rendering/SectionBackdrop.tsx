"use client";

import { useContext, useEffect, useState } from "react";
import { LivingCopyContext } from "@/engine/living/LiveCopy";

type BackdropRequest = {
  controller: AbortController;
  promise: Promise<string | null>;
  subscribers: number;
  settled: boolean;
};
const requests = new Map<string, BackdropRequest>();

function loadBackdrop(prompt: string, mood: "editorial" | "night") {
  const key = JSON.stringify([prompt, mood]);
  const existing = requests.get(key);
  if (existing && !existing.controller.signal.aborted) return existing;
  const controller = new AbortController();
  const promise = fetch("/api/image", {
    method: "POST",
    signal: controller.signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, width: 1280, height: 768, styleMood: mood }),
  })
    .then((response) => response.ok ? response.json() : null)
    .then(async (result) => {
      const url = result?.dataUrl;
      if (typeof url !== "string" || !/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(url)) return null;
      const image = new Image();
      image.src = url;
      await image.decode();
      return url;
    })
    .catch(() => null);
  if (requests.size >= 8) {
    const first = [...requests].find(([, entry]) => entry.settled);
    if (first) requests.delete(first[0]);
  }
  const request: BackdropRequest = { controller, promise, subscribers: 0, settled: false };
  requests.set(key, request);
  void promise.then((url) => {
    request.settled = true;
    if (!url && requests.get(key) === request) requests.delete(key);
  });
  return request;
}

export function useGeneratedBackdrop(prompt: string, mood: "editorial" | "night" = "editorial") {
  const provisional = useContext(LivingCopyContext)?.provisional;
  const [asset, setAsset] = useState<{ key: string; image: string | null; previous: string | null; failed: boolean }>();
  const key = JSON.stringify([prompt, mood]);

  useEffect(() => {
    if (!prompt || provisional) return;
    let mounted = true;
    const request = loadBackdrop(prompt, mood);
    request.subscribers++;
    void request.promise.then((url) => {
      if (mounted) setAsset((old) => ({
        key,
        image: url ?? old?.image ?? null,
        previous: url && url !== old?.image ? old?.image ?? null : null,
        failed: !url,
      }));
    });
    return () => {
      mounted = false;
      request.subscribers--;
      queueMicrotask(() => {
        if (!request.subscribers && !request.settled) request.controller.abort();
      });
    };
  }, [prompt, mood, key, provisional]);

  return {
    image: prompt ? asset?.image : undefined,
    previous: prompt ? asset?.previous : undefined,
    status: !prompt || provisional ? "idle" : asset?.key !== key ? "generating" : asset.failed ? "failed" : "ready",
  } as const;
}

export function SectionBackdrop({ prompt, treatment = "reading" }: { prompt: string; treatment?: "reading" | "product" }) {
  const asset = useGeneratedBackdrop(prompt);
  const overlay = treatment === "product"
    ? "linear-gradient(color-mix(in srgb, var(--v2-paper2) 68%, transparent), transparent 70%)"
    : "linear-gradient(color-mix(in srgb, var(--v2-canvas) 80%, transparent), color-mix(in srgb, var(--v2-canvas) 80%, transparent))";

  return (
    <div aria-hidden="true" data-image-status={asset.status} className="pointer-events-none absolute inset-0 -z-10">
      {asset.previous && <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `${overlay}, url("${asset.previous}")` }} />}
      {asset.image && <div key={asset.image} data-living-image="ready" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `${overlay}, url("${asset.image}")` }} />}
      {!asset.image && asset.status === "failed" && (
        <div className="absolute inset-0" style={{
          backgroundImage: `${overlay}, radial-gradient(ellipse at 80% 24%, var(--v2-accent-soft), transparent 56%), radial-gradient(ellipse at 15% 90%, var(--v2-paper2), var(--v2-surface) 74%)`,
        }} />
      )}
    </div>
  );
}
