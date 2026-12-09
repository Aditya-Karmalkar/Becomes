"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createCopyStore } from "./LiveCopy";
import { LIVING_STREAM, readLivingResponse, type LivingEvent } from "./protocol";
import type { SiteSpecV2 } from "@/engine/schemas/siteV2";

const media = "(prefers-reduced-motion: reduce)";
const mediaState = () => matchMedia(media).matches;
function subscribeMotion(notify: () => void) {
  const query = matchMedia(media);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

const phaseMessages: Record<Extract<LivingEvent, { type: "phase" }>["phase"], string> = {
  planning: "Planning the site…",
  composing: "Composing the pages…",
  editing: "Preparing the edit…",
  validating: "Validating the changes…",
  refining: "Refining the composition…",
};

export function useLivingCanvas() {
  const [store] = useState(createCopyStore);
  const [status, setStatus] = useState<string | null>(null);
  const [operation, setOperation] = useState<"generation" | "edit" | "targeted-edit" | null>(null);
  const [draft, setDraft] = useState<SiteSpecV2 | null>(null);
  const [focus, setFocus] = useState<{ page: string; node: string } | null>(null);
  const [skip, setSkip] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeMotion, mediaState, () => false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  const cancel = (message = "Transformation cancelled.") => {
    request.current?.abort();
    request.current = null;
    setOperation(null);
    setDraft(null);
    setFocus(null);
    setSkip(true);
    store.clear();
    setStatus(message);
  };

  const run = async (body: Record<string, unknown>, revision: number, target: typeof focus = null) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const transaction = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `tx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    const marks = "becomes:" + transaction + ":";
    performance.mark(marks + "start");
    let firstText = false;
    let committed = false;
    store.clear();
    setDraft(null);
    setSkip(false);
    setOperation(target ? "targeted-edit" : body.mode === "edit" ? "edit" : "generation");
    setFocus(target);
    setStatus(target ? "Updating the selection…" : body.mode === "edit" ? "Preparing the edit…" : "Composing your site…");
    try {
      const response = await fetch("/api/transform", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: LIVING_STREAM, "X-Becomes-Transaction": transaction, "X-Becomes-Revision": String(revision) },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const spec = await readLivingResponse(response, { transaction, revision }, (event) => {
        if (request.current !== controller) return;
        if (event.type === "begin") {
          performance.mark(marks + "begin");
          performance.measure("becomes:acknowledgement", marks + "start", marks + "begin");
        } else if (event.type === "phase") {
          setStatus(phaseMessages[event.phase]);
        } else if (event.type === "text") {
          setFocus(null);
          if (!firstText) {
            firstText = true;
            performance.mark(marks + "first-text");
            performance.measure("becomes:first-validated-text", marks + "start", marks + "first-text");
          }
          store.update(event.changes);
        } else if (event.type === "draft" && body.mode === "initial") {
          setDraft(event.spec);
        } else if (event.type === "restore") {
          store.clear();
          setDraft(null);
        }
      });
      if (request.current !== controller) return null;
      committed = true;
      performance.mark(marks + "ready");
      performance.measure("becomes:validated-transformation", marks + "start", marks + "ready");
      setStatus(spec.summary || (body.mode === "edit" ? "Change applied." : "Your site is ready."));
      return spec;
    } catch (error) {
      if (request.current === controller) {
        setSkip(true);
        setStatus(error instanceof Error ? error.message : "The transformation was interrupted.");
      }
      return null;
    } finally {
      for (const name of ["start", "begin", "first-text", "ready"]) performance.clearMarks(marks + name);
      if (request.current === controller) {
        request.current = null;
        setOperation(null);
        setFocus(null);
        if (!committed) {
          store.clear();
          setDraft(null);
        }
      }
    }
  };

  return { active: operation !== null, targetedEditActive: operation === "targeted-edit", cancel, draft, focus, instant: skip || reducedMotion, run, setDraft, setSkip, status, setStatus, store };
}
