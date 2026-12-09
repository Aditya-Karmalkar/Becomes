"use client";

import { useLayoutEffect, useRef } from "react";

type Snapshot = { x: number; y: number; width: number; height: number; element: HTMLElement; parent?: string };

/** FLIP on the existing DOM, keeping input and component identity intact. */
export function useLayoutMorph(spec: object, page: string, instant: boolean, entering: boolean, enabled: boolean) {
  const root = useRef<HTMLDivElement>(null);
  const previous = useRef<{ page: string; nodes: Map<string, Snapshot> } | null>(null);
  const animations = useRef<Animation[]>([]);

  useLayoutEffect(() => {
    const host = root.current;
    if (!host || !enabled) return;
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
    const nodes = new Map<string, Snapshot>();
    for (const element of host.querySelectorAll<HTMLElement>("[data-live-id]")) {
      if (nodes.size >= 60) break;
      const bounds = element.getBoundingClientRect();
      if (bounds.bottom < -150 || bounds.top > innerHeight + 150 || !bounds.width || !bounds.height) continue;
      const parent = element.parentElement?.closest<HTMLElement>("[data-live-id]")?.dataset.liveId;
      nodes.set(element.dataset.liveId!, { x: bounds.left + scrollX, y: bounds.top + scrollY, width: bounds.width, height: bounds.height, element, parent });
    }
    const before = previous.current;
    previous.current = { page, nodes };
    const first = entering && !before;
    if (instant || (!first && before?.page !== page)) return;
    const old = before?.page === page ? before.nodes : new Map<string, Snapshot>();
    const ease = "cubic-bezier(.22,1,.36,1)";
    let remaining = 18;
    for (const [id, current] of nodes) {
      if (!remaining) break;
      const prior = old.get(id);
      if (prior) {
        const parent = current.parent && nodes.get(current.parent);
        const oldParent = current.parent && old.get(current.parent);
        const x = prior.x - current.x - (parent && oldParent ? oldParent.x - parent.x : 0);
        const y = prior.y - current.y - (parent && oldParent ? oldParent.y - parent.y : 0);
        if (Math.abs(x) + Math.abs(y) < 3) continue;
        animations.current.push(current.element.animate([
          { transform: `translate(${x}px, ${y}px)` }, { transform: "none" },
        ], { duration: 270, easing: ease, composite: "add" }));
      } else {
        if (current.parent && !old.has(current.parent) && !first) continue;
        if (current.parent && first && current.element.dataset.liveLevel !== "2") continue;
        animations.current.push(current.element.animate([
          { opacity: .25, transform: "translateY(6px)" }, { opacity: 1, transform: "none" },
        ], { duration: 210, easing: ease, composite: "replace" }));
      }
      remaining--;
    }
    for (const [id, prior] of old) {
      if (!remaining) break;
      if (nodes.has(id) || prior.element.isConnected || (prior.parent && !nodes.has(prior.parent))) continue;
      const ghost = prior.element.cloneNode(true) as HTMLElement;
      ghost.inert = true;
      ghost.setAttribute("aria-hidden", "true");
      ghost.removeAttribute("id");
      ghost.removeAttribute("data-live-id");
      for (const element of ghost.querySelectorAll("[id], [data-live-id]")) {
        element.removeAttribute("id");
        element.removeAttribute("data-live-id");
      }
      Object.assign(ghost.style, {
        position: "fixed", pointerEvents: "none", zIndex: "1", margin: "0",
        left: `${prior.x - scrollX}px`, top: `${prior.y - scrollY}px`,
        width: `${prior.width}px`, height: `${prior.height}px`,
      });
      host.append(ghost);
      const animation = ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140 });
      void animation.finished.catch(() => {}).finally(() => ghost.remove());
      animations.current.push(animation);
      remaining--;
    }
    return () => animations.current.forEach((animation) => animation.cancel());
  }, [spec, page, instant, entering, enabled]);

  return root;
}
