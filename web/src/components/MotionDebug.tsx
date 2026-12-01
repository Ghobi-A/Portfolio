import { useEffect, useState } from "react";
import { getPref, isLite, isReduced, systemReduced } from "../lib/motion";

/**
 * Diagnostic panel, shown only with ?motion-debug in the address. It answers
 * "why isn't this page moving (smoothly) on my computer?": the motion setting and
 * where it came from, whether a GPU is drawing, which effects are running, and
 * the live frame rate.
 */
export default function MotionDebug() {
  const [on, setOn] = useState(false);
  const [rows, setRows] = useState<[string, string][]>([]);
  useEffect(() => { setOn(new URLSearchParams(location.search).has("motion-debug")); }, []);
  useEffect(() => {
    if (!on) return;
    let renderer = "no WebGL2";
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (gl) {
        const info = gl.getExtension("WEBGL_debug_renderer_info");
        renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    } catch { renderer = "WebGL blocked"; }
    let frames = 0, slow = 0, last = performance.now(), start = last, raf = 0;
    const tick = (now: number) => {
      frames += 1; if (now - last > 34) slow += 1; last = now;
      if (now - start >= 1000) {
        const w = window as unknown as { portfolioMotion?: { lenis?: unknown } };
        const root = document.documentElement;
        setRows([
          ["Motion", isReduced() ? "off" : "on"],
          ["Choice", getPref() === "system" ? "following device" : getPref() === "full" ? "on (your choice)" : "off (your choice)"],
          ["Device asks to reduce motion", systemReduced() ? "yes" : "no"],
          ["GPU drawing", isLite() ? "no (lite mode: blur and shader off)" : "yes"],
          ["WebGL renderer", renderer],
          ["Shader field", root.classList.contains("has-field") ? (document.querySelector(".slat-canvas canvas") ? "running" : "allowed") : "off"],
          ["Smooth scroll (Lenis)", w.portfolioMotion?.lenis ? "on" : "off"],
          ["Frame rate", `${Math.round((frames * 1000) / (now - start))} fps · ${slow} slow frames`],
          ["Screen", `${innerWidth}×${innerHeight} @${devicePixelRatio}x`],
        ]);
        frames = 0; slow = 0; start = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  if (!on) return null;
  return (
    <aside className="motion-debug" aria-label="Motion diagnostics">
      <b>Motion diagnostics</b>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </aside>
  );
}
