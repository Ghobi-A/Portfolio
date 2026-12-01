/*
 * One source of truth for "should this page move?".
 *
 * Until now every animation followed the operating system's reduced-motion
 * setting directly. On Windows that setting is "Animation effects" (Settings ›
 * Accessibility › Visual effects), and it is also switched off by "Adjust for
 * best performance" and by some battery and remote-desktop profiles, so on many
 * computers the whole site silently went static with no way back.
 *
 * Now: the system setting is still the default, but a visitor can choose
 * "Motion on" or "Motion off" from the header, and that choice is remembered
 * (localStorage, this browser only). The inline head script applies the same rule
 * before first paint, so CSS can key off html[data-reduced].
 *
 * Separately, html[data-lite] marks browsers drawing without a GPU (hardware
 * acceleration off, or a software WebGL renderer). Motion stays on there, but
 * the costly parts go: blur filters, backdrop blur and the shader field.
 */
import { useSyncExternalStore } from "react";

export type MotionPref = "system" | "full" | "reduced";
const KEY = "portfolio-motion";
const QUERY = "(prefers-reduced-motion: reduce)";
const listeners = new Set<() => void>();
const browser = typeof window !== "undefined";
/** The choice made on this page (also covers browsers that block storage). */
let memory: MotionPref | null = null;

export function getPref(): MotionPref {
  if (!browser) return "system";
  if (memory) return memory;
  try {
    const stored = localStorage.getItem(KEY);
    return stored === "full" || stored === "reduced" ? stored : "system";
  } catch { return "system"; }
}

export const systemReduced = () => browser && matchMedia(QUERY).matches;
export const isReduced = () => {
  if (!browser) return false;
  const pref = getPref();
  return pref === "reduced" || (pref === "system" && systemReduced());
};
/** No GPU: keep motion, drop blur, backdrop blur and the shader. */
export const isLite = () => browser && document.documentElement.hasAttribute("data-lite");

function apply() {
  document.documentElement.toggleAttribute("data-reduced", isReduced());
  listeners.forEach((listen) => listen());
}

export function setPref(pref: MotionPref): void {
  try {
    if (pref === "system") localStorage.removeItem(KEY); else localStorage.setItem(KEY, pref);
  } catch { /* storage blocked: the choice lasts for this page only */ }
  memory = pref;
  apply();
}

let watching = false;
function subscribe(listener: () => void) {
  if (!watching && browser) {
    watching = true;
    matchMedia(QUERY).addEventListener("change", apply);
    addEventListener("storage", (event) => { if (event.key === KEY) { memory = null; apply(); } });
  }
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}


/** Reduced motion as React state (false on the server and during hydration). */
export const useReducedMotion = () => useSyncExternalStore(subscribe, isReduced, () => false);
export const usePref = () => useSyncExternalStore(subscribe, getPref, () => "system" as MotionPref);
export const onMotionChange = subscribe;
