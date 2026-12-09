"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { generatedScrollOptions } from "@/engine/rendering/scrollSettings";
import { findSiteAnchor } from "@/engine/rendering/siteAnchors";
import { normalizeRoutePath, type DataRecordV2, type ScheduleSlotV2, type SiteSpecV2 } from "@/engine/schemas/siteV2";

export interface CartEntry {
  productId: string;
  quantity: number;
}

interface PersistedTabSession {
  spec: SiteSpecV2;
  history: SiteSpecV2[];
  future: SiteSpecV2[];
  currentPath: string;
  cart: CartEntry[];
}

interface SessionContextValue {
  spec: SiteSpecV2;
  currentPath: string;
  selectedNodeId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  cart: CartEntry[];
  navigate: (rawPath: string) => void;
  selectNode: (nodeId: string | null) => void;
  commitSpec: (next: SiteSpecV2) => void;
  undo: () => void;
  redo: () => void;
  createRecord: (record: Omit<DataRecordV2, "id">) => void;
  updateRecord: (id: string, patch: Partial<Omit<DataRecordV2, "id">>) => void;
  cycleRecordStatus: (id: string) => void;
  moveRecordStage: (id: string, stage: DataRecordV2["stage"]) => void;
  deleteRecord: (id: string) => void;
  createScheduleSlot: (slot: Omit<ScheduleSlotV2, "id">) => void;
  updateScheduleSlotStatus: (id: string, status: ScheduleSlotV2["status"]) => void;
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

const TAB_ID_KEY = "becomes:v2:tab-id";

function getTabStorageKey(): string | null {
  if (typeof window === "undefined") return null;
  try {
    let id = window.sessionStorage.getItem(TAB_ID_KEY);
    if (!id) {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      window.sessionStorage.setItem(TAB_ID_KEY, id);
    }
    return `becomes:v2:session:${id}`;
  } catch {
    return null;
  }
}

export function loadTabSession(): PersistedTabSession | null {
  const key = getTabStorageKey();
  if (!key) return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedTabSession;
    if (!parsed?.spec?.pages?.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearTabSession() {
  const key = getTabStorageKey();
  if (!key) return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

function saveTabSession(state: PersistedTabSession) {
  const key = getTabStorageKey();
  if (!key) return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function readRouteFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const route = params.get("route");
  return route ? normalizeRoutePath(route) : null;
}

const STATUS_CYCLE = ["Queued", "Active", "In Review", "Completed"];

export function SessionProviderV2({
  spec: externalSpec,
  onExternalSpecChange,
  syncBrowserHistory = true,
  provisional = false,
  children,
}: {
  spec: SiteSpecV2;
  onExternalSpecChange?: (next: SiteSpecV2) => void;
  syncBrowserHistory?: boolean;
  provisional?: boolean;
  children: React.ReactNode;
}) {
  const [history, setHistory] = useState<SiteSpecV2[]>([]);
  const [future, setFuture] = useState<SiteSpecV2[]>([]);
  const [localSpec, setLocalSpec] = useState<SiteSpecV2>(externalSpec);
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const fromUrl = syncBrowserHistory ? readRouteFromUrl() : null;
    if (fromUrl && externalSpec.pages.some((p) => p.path === fromUrl)) {
      return fromUrl;
    }
    return externalSpec.pages[0]?.path ?? "/";
  });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const scroll = useRef<Lenis | null>(null);

  useEffect(() => {
    const instance = new Lenis(generatedScrollOptions);
    scroll.current = instance;
    return () => {
      scroll.current = null;
      instance.destroy();
    };
  }, []);

  // Sync external spec updates (only when parent generates a genuinely new object reference)
  const [lastExternalSpec, setLastExternalSpec] = useState<SiteSpecV2>(externalSpec);
  const [wasProvisional, setWasProvisional] = useState(provisional);
  if (externalSpec !== lastExternalSpec || provisional !== wasProvisional) {
    setWasProvisional(provisional);
    setLastExternalSpec(externalSpec);
    if (externalSpec !== localSpec) {
      if (externalSpec.siteId !== localSpec.siteId) {
        setHistory([]);
        setFuture([]);
        setCart([]);
        setSelectedNodeId(null);
        setCurrentPath(externalSpec.pages[0]?.path ?? "/");
      } else {
        if (!wasProvisional) setHistory((prev) => [...prev.slice(-14), localSpec]);
        setFuture([]);
        if (!externalSpec.pages.some((p) => p.path === currentPath)) {
          setCurrentPath(externalSpec.pages[0]?.path ?? "/");
        }
      }
      setLocalSpec(externalSpec);
    }
  }

  useEffect(() => {
    if (provisional) return;
    saveTabSession({
      spec: localSpec,
      history: history.slice(-12),
      future: future.slice(-8),
      currentPath,
      cart,
    });
  }, [localSpec, history, future, currentPath, cart, provisional]);

  useEffect(() => {
    if (!syncBrowserHistory) return;
    const onPopState = () => {
      const target = readRouteFromUrl() ?? "/";
      if (localSpec.pages.some((p) => p.path === target)) {
        setCurrentPath(target);
        setSelectedNodeId(null);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [localSpec.pages, syncBrowserHistory]);

  const navigate = useCallback(
    (rawPath: string) => {
      const anchor = rawPath.match(/^(?:\/)?#([a-z0-9-]+)$/i)?.[1];
      if (anchor) {
        const target = findSiteAnchor(anchor);
        if (target) {
          target.focus({ preventScroll: true });
          if (scroll.current) scroll.current.scrollTo(target);
          else target.scrollIntoView({ block: "start" });
        }
        return;
      }
      const normalized = normalizeRoutePath(rawPath);
      const exists = localSpec.pages.some((p) => p.path === normalized);
      const dest = exists ? normalized : localSpec.pages[0]?.path ?? "/";
      setCurrentPath(dest);
      setSelectedNodeId(null);

      if (syncBrowserHistory && typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (dest === "/") {
          url.searchParams.delete("route");
        } else {
          url.searchParams.set("route", dest);
        }
        window.history.pushState({ becomesPath: dest }, "", url.toString());
      }

      if (scroll.current) scroll.current.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: "instant" });
    },
    [localSpec.pages, syncBrowserHistory]
  );

  const commitSpec = useCallback(
    (next: SiteSpecV2) => {
      const bumped: SiteSpecV2 = {
        ...next,
        revision: Math.max(next.revision, localSpec.revision + 1),
      };
      setHistory((prev) => [...prev.slice(-14), localSpec]);
      setFuture([]);
      setLocalSpec(bumped);
      setLastExternalSpec(bumped);
      onExternalSpecChange?.(bumped);
    },
    [localSpec, onExternalSpecChange]
  );

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setFuture((f) => [localSpec, ...f.slice(0, 10)]);
    setLocalSpec(previous);
    setLastExternalSpec(previous);
    onExternalSpecChange?.(previous);
    if (!previous.pages.some((p) => p.path === currentPath)) {
      setCurrentPath(previous.pages[0]?.path ?? "/");
    }
  }, [history, localSpec, currentPath, onExternalSpecChange]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setHistory((h) => [...h.slice(-14), localSpec]);
    setLocalSpec(next);
    setLastExternalSpec(next);
    onExternalSpecChange?.(next);
  }, [future, localSpec, onExternalSpecChange]);

  const updateDatasets = useCallback(
    (updater: (ds: SiteSpecV2["datasets"]) => SiteSpecV2["datasets"]) => {
      const next: SiteSpecV2 = {
        ...localSpec,
        revision: localSpec.revision + 1,
        datasets: updater(localSpec.datasets),
      };
      setLocalSpec(next);
      setLastExternalSpec(next);
      onExternalSpecChange?.(next);
    },
    [localSpec, onExternalSpecChange]
  );

  const createRecord = useCallback(
    (record: Omit<DataRecordV2, "id">) => {
      const id = `rec-${Date.now().toString(36)}`;
      updateDatasets((ds) => ({
        ...ds,
        records: [{ id, ...record }, ...ds.records],
      }));
    },
    [updateDatasets]
  );

  const cycleRecordStatus = useCallback(
    (id: string) => {
      updateDatasets((ds) => ({
        ...ds,
        records: ds.records.map((r) => {
          if (r.id !== id) return r;
          const idx = STATUS_CYCLE.indexOf(r.status);
          const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
          return { ...r, status: nextStatus };
        }),
      }));
    },
    [updateDatasets]
  );

  const updateRecord = useCallback(
    (id: string, patch: Partial<Omit<DataRecordV2, "id">>) => {
      updateDatasets((ds) => ({
        ...ds,
        records: ds.records.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
    },
    [updateDatasets]
  );

  const moveRecordStage = useCallback(
    (id: string, stage: DataRecordV2["stage"]) => {
      updateDatasets((ds) => ({
        ...ds,
        records: ds.records.map((r) => (r.id === id ? { ...r, stage } : r)),
      }));
    },
    [updateDatasets]
  );

  const deleteRecord = useCallback(
    (id: string) => {
      updateDatasets((ds) => ({
        ...ds,
        records: ds.records.filter((r) => r.id !== id),
      }));
    },
    [updateDatasets]
  );

  const createScheduleSlot = useCallback(
    (slot: Omit<ScheduleSlotV2, "id">) => {
      const id = `slot-${Date.now().toString(36)}`;
      updateDatasets((ds) => ({
        ...ds,
        scheduleSlots: [...ds.scheduleSlots, { id, ...slot }],
      }));
    },
    [updateDatasets]
  );

  const updateScheduleSlotStatus = useCallback(
    (id: string, status: ScheduleSlotV2["status"]) => {
      updateDatasets((ds) => ({
        ...ds,
        scheduleSlots: ds.scheduleSlots.map((s) => (s.id === id ? { ...s, status } : s)),
      }));
    },
    [updateDatasets]
  );

  const addToCart = useCallback((productId: string) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const value = useMemo<SessionContextValue>(
    () => ({
      spec: localSpec,
      currentPath,
      selectedNodeId,
      canUndo: history.length > 0,
      canRedo: future.length > 0,
      cart,
      navigate,
      selectNode: setSelectedNodeId,
      commitSpec,
      undo,
      redo,
      createRecord,
      updateRecord,
      cycleRecordStatus,
      moveRecordStage,
      deleteRecord,
      createScheduleSlot,
      updateScheduleSlotStatus,
      addToCart,
      removeFromCart,
      clearCart,
    }),
    [
      localSpec,
      currentPath,
      selectedNodeId,
      history.length,
      future.length,
      cart,
      navigate,
      commitSpec,
      undo,
      redo,
      createRecord,
      updateRecord,
      cycleRecordStatus,
      moveRecordStage,
      deleteRecord,
      createScheduleSlot,
      updateScheduleSlotStatus,
      addToCart,
      removeFromCart,
      clearCart,
    ]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSessionV2(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSessionV2 must be used inside SessionProviderV2");
  }
  return ctx;
}
