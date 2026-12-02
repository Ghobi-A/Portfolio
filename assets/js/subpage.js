/* Subpage motion and interaction, shared by the case studies and the dashboard.
 * - A fuchsia reading-progress rule under the header.
 * - Headings, paragraphs, figures and tables fade up into place as they enter
 *   (softly blurred on desktop), in reading order. Anything already on screen at
 *   load joins a short opening sequence.
 * - Dashboard bars become focusable; hover, focus or tap states the exact value.
 * - Every chart on every subpage: marks grow or draw in as the chart arrives; a
 *   tooltip fades in over any mark that carries a value (SVG <title> or title
 *   attribute), the other marks dim, and line charts get a crosshair that snaps
 *   to the nearest point. Touch shows the same tooltip on tap.
 * Content is fully visible without this script, and reduced motion skips the
 * movement (the tooltips stay). */
(() => {
  "use strict";
  // The homepage's header choice ("Motion on/off") applies here too; else the device setting.
  const html = document.documentElement;
  let choice = null;
  try { choice = localStorage.getItem("portfolio-motion"); } catch (error) { /* storage blocked */ }
  if (choice === "full") html.setAttribute("data-motion-full", "");
  const reduced = choice === "reduced" || (choice !== "full" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (reduced) html.setAttribute("data-reduced", "");
  // Without a GPU (hardware acceleration off), drop the header's backdrop blur.
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    const info = gl && gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = gl ? String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) : "";
    if (!gl || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) html.setAttribute("data-lite", "");
    if (gl) gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch (error) { /* WebGL blocked: leave the header as it is */ }
  const desktop = matchMedia("(min-width: 761px)").matches;

  // Reading progress.
  const bar = document.createElement("div");
  bar.className = "reading-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  let frame = 0;
  const progress = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(progress); }, { passive: true });
  addEventListener("resize", progress, { passive: true });
  progress();

  const animateIn = (element, delay) => {
    if (reduced || !element.animate) return;
    element.animate(
      [{ opacity: 0, transform: "translateY(18px)", filter: desktop ? "blur(4px)" : "none" },
       { opacity: 1, transform: "none", filter: "none" }],
      { duration: 720, delay, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" },
    );
  };

  // Fade-up reveals for long-form pages.
  const root = document.querySelector(".case-page, .ai-case, .methodology, .td-noir main");
  if (root && !reduced && "IntersectionObserver" in window) {
    const targets = [...root.querySelectorAll(":scope > *, .architecture > div, .ai-proof > div, li, tr")]
      .filter((el) => !el.matches("script, style, .skip-link, ol, ul, tbody, thead, table") && el.getBoundingClientRect().height > 0);
    const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
    let opening = 0;
    targets.filter(onScreen).forEach((el) => animateIn(el, 60 + Math.min(opening++, 10) * 70));
    const pending = targets.filter((el) => !onScreen(el));
    // Hide only what is below the fold, and only once JavaScript is running.
    pending.forEach((el) => { el.style.opacity = "0"; });
    const io = new IntersectionObserver((entries) => {
      let batch = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        io.unobserve(el);
        el.style.opacity = "";
        animateIn(el, Math.min(batch++, 6) * 70);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    pending.forEach((el) => io.observe(el));
    // Safety: never leave anything hidden (printing, find-in-page, odd viewports).
    addEventListener("beforeprint", () => pending.forEach((el) => { el.style.opacity = ""; }));
    setTimeout(() => pending.forEach((el) => { if (el.style.opacity === "0" && onScreen(el)) { el.style.opacity = ""; } }), 2500);
  }

  // Dashboard: animate each page switch and make bars interrogable.
  const content = document.getElementById("content");
  if (content) {
    const enhance = () => {
      content.querySelectorAll(".panel, .kpi").forEach((el, i) => animateIn(el, Math.min(i, 9) * 45));
      content.querySelectorAll(".bars").forEach((bars) => {
        if (bars.dataset.enhanced) return;
        bars.dataset.enhanced = "true";
        const readout = document.createElement("p");
        readout.className = "bar-readout";
        readout.setAttribute("aria-live", "polite");
        const rows = [...bars.querySelectorAll(".bar")];
        const total = rows.length;
        const describe = (row, index) => {
          const label = row.querySelector(".bar-label")?.textContent.trim();
          const value = row.querySelector(".bar-value")?.textContent.trim();
          readout.textContent = `${label}: ${value} (${index + 1} of ${total} bars)`;
        };
        readout.textContent = "Point at, tap or tab to a bar for its exact value.";
        rows.forEach((row, index) => {
          row.tabIndex = 0;
          row.setAttribute("aria-label", row.getAttribute("title") || "");
          row.addEventListener("pointerenter", () => describe(row, index));
          row.addEventListener("focus", () => describe(row, index));
          if (!reduced && row.querySelector(".fill")?.animate) {
            row.querySelector(".fill").animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
              { duration: 900, delay: 120 + index * 40, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
          }
        });
        bars.after(readout);
      });
    };
    new MutationObserver(enhance).observe(content, { childList: true });
    enhance();
  }

  // ---------------------------------------------------------------- charts --
  const charted = (svg) => svg.getBoundingClientRect().width >= 160 && !svg.closest(".sub-header, .sub-brand, a, button");

  // Entrance: bars grow from their baseline, lines draw, points pop in.
  const entered = new WeakSet();
  const animateChart = (svg) => {
    if (reduced || entered.has(svg) || !svg.animate) return;
    entered.add(svg);
    const ease = "cubic-bezier(.16,1,.3,1)";
    svg.querySelectorAll("rect").forEach((rect, i) => {
      const height = rect.getBBox ? rect.getBBox().height : 0;
      if (height < 2) return;
      rect.style.transformBox = "fill-box";
      rect.style.transformOrigin = "50% 100%";
      rect.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 800, delay: 80 + Math.min(i, 14) * 45, easing: ease, fill: "backwards" });
    });
    svg.querySelectorAll("polyline, path").forEach((line) => {
      const style = getComputedStyle(line);
      if (style.fill !== "none" || !line.getTotalLength) return;
      let length = 0;
      try { length = line.getTotalLength(); } catch (error) { return; }
      if (length < 40) return;
      line.animate([{ strokeDasharray: `${length}`, strokeDashoffset: `${length}` }, { strokeDasharray: `${length}`, strokeDashoffset: "0" }], { duration: 1100, delay: 150, easing: "cubic-bezier(.77,0,.175,1)" });
    });
    svg.querySelectorAll("circle").forEach((dot, i) => {
      dot.style.transformBox = "fill-box";
      dot.style.transformOrigin = "50% 50%";
      dot.animate([{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)" }], { duration: 450, delay: 300 + Math.min(i, 40) * 12, easing: ease, fill: "backwards" });
    });
  };
  const chartIO = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { chartIO.unobserve(entry.target); animateChart(entry.target); } });
  }, { rootMargin: "0px 0px -10% 0px" }) : null;
  const watch = (scope) => {
    scope.querySelectorAll?.("svg").forEach((svg) => { if (!entered.has(svg) && charted(svg)) chartIO?.observe(svg); });
  };

  // Tooltip, dimming and crosshair, delegated so charts drawn later are covered.
  const tip = document.createElement("div");
  tip.className = "sub-tip";
  tip.setAttribute("aria-hidden", "true");
  const cross = document.createElement("div");
  cross.className = "sub-cross";
  cross.setAttribute("aria-hidden", "true");
  document.body.append(tip, cross);
  const label = (el) => {
    if (el.dataset && el.dataset.tip !== undefined) return el.dataset.tip;
    const own = el instanceof SVGElement ? [...el.children].find((c) => c.tagName.toLowerCase() === "title") : null;
    if (own) {
      el.setAttribute("data-tip", own.textContent.trim());
      if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", own.textContent.trim());
      own.remove(); // stop the browser's own tooltip doubling up
      return el.dataset.tip;
    }
    if (el.hasAttribute && el.hasAttribute("title") && el.closest("svg, .bars, .chart, .panel, figure")) {
      el.setAttribute("data-tip", el.getAttribute("title"));
      if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", el.getAttribute("title"));
      el.removeAttribute("title");
      return el.dataset.tip;
    }
    return null;
  };
  const markFor = (target) => {
    for (let el = target; el && el !== document.body; el = el.parentElement || el.parentNode) {
      if (!(el instanceof Element)) break;
      if (el.matches("svg") && !el.parentElement?.closest("svg")) return null;
      if (label(el) !== null) return el;
    }
    return null;
  };
  let hot = null;
  let hotSvg = null;
  const clear = () => {
    tip.classList.remove("is-on");
    cross.classList.remove("is-on");
    hot?.classList.remove("is-hot");
    hotSvg?.classList.remove("is-probing");
    hot = null; hotSvg = null;
  };
  const show = (mark, x, y, snapX) => {
    if (hot !== mark) {
      hot?.classList.remove("is-hot");
      mark.classList.add("is-hot");
      hot = mark;
      tip.textContent = mark.dataset.tip;
    }
    const svg = mark.closest("svg");
    if (hotSvg !== svg) { hotSvg?.classList.remove("is-probing"); svg?.classList.add("is-probing"); hotSvg = svg; }
    if (snapX !== undefined && svg) {
      const box = svg.getBoundingClientRect();
      cross.style.transform = `translate(${snapX}px, ${box.top}px)`;
      cross.style.height = `${box.height}px`;
      cross.classList.add("is-on");
    } else cross.classList.remove("is-on");
    const w = tip.offsetWidth, h = tip.offsetHeight;
    const left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2));
    const top = y - h - 16 > 8 ? y - h - 16 : y + 20;
    tip.style.transform = `translate(${left}px, ${top}px)`;
    tip.classList.add("is-on");
  };
  // Line charts: snap to the nearest point that carries a value.
  const snap = (svg, clientX) => {
    const points = [...svg.querySelectorAll("circle")].filter((c) => label(c) !== null);
    if (points.length < 4) return null;
    let best = null, distance = Infinity;
    points.forEach((p) => { const r = p.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - clientX); if (d < distance) { distance = d; best = p; } });
    return best;
  };
  let pending = null, raf = 0;
  const probe = () => {
    raf = 0;
    const event = pending;
    if (!event) return;
    const target = event.target;
    const svg = target instanceof Element ? target.closest("svg") : null;
    const point = svg && charted(svg) ? snap(svg, event.clientX) : null;
    if (point) {
      const r = point.getBoundingClientRect();
      show(point, r.left + r.width / 2, r.top, r.left + r.width / 2);
      return;
    }
    const mark = target instanceof Element ? markFor(target) : null;
    if (!mark) { clear(); return; }
    const r = mark.getBoundingClientRect();
    show(mark, mark.matches(".bar") ? event.clientX : r.left + r.width / 2, mark.matches(".bar") ? r.top : r.top);
  };
  document.addEventListener("pointermove", (event) => { pending = event; if (!raf) raf = requestAnimationFrame(probe); }, { passive: true });
  document.addEventListener("pointerdown", (event) => { if (event.pointerType !== "mouse") { pending = event; probe(); } }, { passive: true });
  addEventListener("scroll", clear, { passive: true });
  document.addEventListener("focusin", (event) => {
    const mark = event.target instanceof Element ? markFor(event.target) : null;
    if (mark) { const r = mark.getBoundingClientRect(); show(mark, r.left + r.width / 2, r.top); }
  });
  document.addEventListener("focusout", clear);

  watch(document);
  new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
    if (node.nodeType !== 1) return;
    if (node.matches("svg")) { if (charted(node)) chartIO?.observe(node); } else watch(node);
  }))).observe(document.body, { childList: true, subtree: true });
})();
