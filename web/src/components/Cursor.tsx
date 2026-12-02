import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { CHART_AREAS } from "../lib/chartLab";
import { useFinePointer, useReduced } from "../lib/hooks";

/** A fuchsia companion for fine pointers. It fades in only where it helps: as a
 *  small reading light over charts, and as a labelled ring ("View") over
 *  [data-cursor] areas. Elsewhere it fades out; the system cursor stays. */
export default function Cursor() {
  const fine = useFinePointer();
  const reduced = useReduced();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 45, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 600, damping: 45, mass: 0.6 });
  const [label, setLabel] = useState<string | null>(null);
  const [hover, setHover] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!fine || reduced) return;
    // Position goes straight to motion values (no React render); state changes only
    // when the element under the pointer changes.
    let last: EventTarget | null = null;
    const move = (event: PointerEvent) => {
      x.set(event.clientX); y.set(event.clientY); setShown(true);
      if (event.target === last) return;
      last = event.target;
      const target = event.target as HTMLElement;
      const hint = target.closest?.<HTMLElement>("[data-cursor]");
      setLabel(hint?.dataset.cursor ?? null);
      // Only shown where it helps: over charts (a reading light) and labelled previews.
      setHover(!hint && !!target.closest?.(CHART_AREAS));
    };
    const leave = () => setShown(false);
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => { document.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
  }, [fine, reduced, x, y]);

  if (!fine || reduced) return null;
  // One 76px circle, scaled: transforms stay on the compositor, where animating
  // width, height and margins relaid out the page on every frame.
  const scale = label ? 1 : hover ? 14 / 76 : 10 / 76;
  return (
    <motion.div className={`cursor${label ? " is-label" : ""}${hover ? " is-chart" : ""}${shown && (label || hover) ? " is-on" : ""}`} aria-hidden="true"
      style={{ x: sx, y: sy }}
      initial={{ opacity: 0, scale }}
      animate={{ scale, opacity: shown && (label || hover) ? 1 : 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 30, opacity: { duration: 0.35, ease: [0.23, 1, 0.32, 1] } }}>
      <motion.span animate={{ scale: label ? 1 : 0.4, opacity: label ? 1 : 0 }}>{label}</motion.span>
    </motion.div>
  );
}
