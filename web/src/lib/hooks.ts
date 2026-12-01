import { useEffect, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "./motion";

/** False during prerender and the hydration pass, true once React owns the page.
 *  Interactive-only UI (tabs, previews, cursor) switches on from here, so the
 *  server HTML and the first client render always match. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

/* One subscribe function per query, so React does not resubscribe on every render. */
const subscribers = new Map<string, (notify: () => void) => () => void>();
function subscribeMedia(query: string) {
  let subscribe = subscribers.get(query);
  if (!subscribe) {
    subscribe = (notify: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    };
    subscribers.set(query, subscribe);
  }
  return subscribe;
}

/** A media query as React state; false on the server. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(subscribeMedia(query), () => window.matchMedia(query).matches, () => false);
}

/** Reduced motion: the visitor's header choice, else the system setting. */
export const useReduced = useReducedMotion;
export const useFinePointer = () => useMedia("(hover: hover) and (pointer: fine)");
