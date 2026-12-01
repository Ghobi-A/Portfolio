import { setPref, systemReduced, usePref, useReducedMotion } from "../lib/motion";
import { useHydrated } from "../lib/hooks";

/**
 * "Motion on / off" in the header. The default follows the operating system;
 * a click records an explicit choice for this browser. If the system asks for
 * reduced motion, the label says so, which is the usual reason a visitor sees
 * a still page.
 */
export default function MotionToggle() {
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const pref = usePref();
  if (!hydrated) return null;
  const fromSystem = pref === "system" && systemReduced();
  const title = fromSystem
    ? "Motion is off because your device asks for reduced motion (on Windows: Settings › Accessibility › Visual effects › Animation effects). Click to turn it on for this site."
    : pref === "system" ? "Following your device's motion setting. Click to turn motion off." : "Your choice for this site. Click to switch.";
  return (
    <button type="button" className={`motion-toggle${reduced ? " is-off" : ""}`} aria-pressed={!reduced} title={title}
      onClick={() => setPref(reduced ? "full" : "reduced")}>
      <span className="motion-toggle-dot" aria-hidden="true" />
      <span><span className="motion-toggle-word">Motion </span>{reduced ? "off" : "on"}</span>
      {fromSystem && <small>system</small>}
    </button>
  );
}
