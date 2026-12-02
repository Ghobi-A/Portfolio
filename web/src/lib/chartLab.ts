/*
 * Chart explorers: sliders and line choices under the evidence charts.
 *
 *  Privacy vs utility  slide along ε and read any line at any point; switch
 *                      between the drawn guide, two least-squares fits and your
 *                      own line (two sliders), and compare its error with the
 *                      best fit. Residuals are drawn on the chart.
 *  Spark partitions    fit Amdahl's law with a serial-fraction slider, snap to
 *                      the least-squares value, and read the curve at any
 *                      partition count between 1 and 8.
 *  EdgeAuth            turn the measured false rejection rates into expected
 *                      owner lock-outs for a chosen number of unlocks a day.
 *  TensorFlow input    time to read a dataset of any size at the two measured
 *                      input rates.
 *
 * Everything is arithmetic on the published means. Lines and fits stay inside
 * the measured range, and every panel says what the numbers are not.
 */
import { BUDGETS, REFERENCE_AUC, three } from "./bench";
import { FITS, LOG_EPS, MODEL_LABEL, custom, lineAt, lower, residuals, state, upper, type LineModel } from "./privacyModel";

/** Where the cursor light and panel spotlight are allowed to appear. */
export const CHART_AREAS = "svg[data-privacy-plot], .partition-chart svg, svg[data-frr-chart], .bar-compare, .lab-explorer, .preview-chart, .pv-bars";

const NS = "http://www.w3.org/2000/svg";
function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, html = ""): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  if (html) node.innerHTML = html;
  return node;
}
function s<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  return node;
}
let uid = 0;
function slider(label: string, min: number, max: number, step: number, value: number) {
  const id = `lab-range-${++uid}`;
  const wrap = h("div", { class: "lab-slider" });
  const head = h("label", { for: id }, `<span>${label}</span>`);
  const out = h("output", { for: id });
  head.append(out);
  const input = h("input", { id, type: "range", min: String(min), max: String(max), step: String(step), value: String(value) });
  wrap.append(head, input);
  const paint = () => input.style.setProperty("--fill", `${((Number(input.value) - min) / (max - min)) * 100}%`);
  input.addEventListener("input", paint);
  paint();
  return { wrap, input, out, paint };
}
function segmented<T extends string>(label: string, options: [T, string][], initial: T, onPick: (value: T) => void) {
  const group = h("div", { class: "lab-seg", role: "group", "aria-label": label });
  const buttons = options.map(([value, text]) => {
    const button = h("button", { type: "button", "aria-pressed": String(value === initial), "data-value": value }, text);
    button.addEventListener("click", () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      onPick(value);
    });
    return button;
  });
  group.append(...buttons);
  return group;
}
const signed = (value: number, digits = 3) => {
  const text = Math.abs(value).toFixed(digits);
  return Number(text) === 0 ? text : `${value >= 0 ? "+" : "−"}${text}`;
};
const grouped = (value: number) => Math.round(value).toLocaleString("en-GB");
function duration(seconds: number) {
  if (seconds < 1) return `${(seconds * 1000).toFixed(0)} ms`;
  if (seconds < 120) return `${seconds.toFixed(seconds < 10 ? 2 : 1)} s`;
  if (seconds < 7200) return `${(seconds / 60).toFixed(1)} min`;
  return `${(seconds / 3600).toFixed(1)} h`;
}

/* ------------------------------------------------------------ privacy -- */
const PLOT = { left: 72, right: 654, top: 48, bottom: 416, logMin: Math.log(0.25), logMax: Math.log(8) };

function privacyLab(root: HTMLElement) {
  const figure = root.querySelector<HTMLElement>(".frontier");
  const svg = () => root.querySelector<SVGSVGElement>("svg[data-privacy-plot]");
  if (!figure || figure.querySelector(".lab-explorer")) return;
  const full = () => !!root.querySelector<HTMLInputElement>("[data-privacy-full-scale]")?.checked;
  const xOf = (logEps: number) => PLOT.left + ((logEps - PLOT.logMin) / (PLOT.logMax - PLOT.logMin)) * (PLOT.right - PLOT.left);
  const yOf = (auc: number) => {
    const [lo, hi] = full() ? [0, 1] : [0.9, 0.97];
    return PLOT.bottom - ((Math.min(hi, Math.max(lo, auc)) - lo) / (hi - lo)) * (PLOT.bottom - PLOT.top);
  };
  const [x0, x1] = [LOG_EPS[0], LOG_EPS[LOG_EPS.length - 1]];
  let logEps = Math.log(1);

  const panel = h("div", { class: "lab-explorer", role: "group", "aria-label": "Explore the privacy–utility line" });
  panel.append(h("p", { class: "lab-title" }, "Explore the line <span>slide, switch, fit</span>"));
  const models = segmented<LineModel>("Line through the measurements", [["guide", MODEL_LABEL.guide], ["loglinear", MODEL_LABEL.loglinear], ["plateau", MODEL_LABEL.plateau], ["custom", MODEL_LABEL.custom]], state.model, (value) => { state.model = value; update(); });
  const eps = slider("Privacy budget ε", 0, 1000, 1, Math.round(((logEps - x0) / (x1 - x0)) * 1000));
  const own = h("div", { class: "lab-own", hidden: "" });
  const ownA = slider("Your line: AUC at ε 1", 0.92, 0.96, 0.0005, custom.a);
  const ownB = slider("Your line: change per doubling of ε", -0.01, 0.02, 0.0005, custom.b * Math.LN2);
  const snap = h("button", { type: "button", class: "lab-snap" }, "Snap to best fit");
  own.append(ownA.wrap, ownB.wrap, snap);
  const readout = h("dl", { class: "lab-readout", "aria-live": "polite" });
  const resid = h("p", { class: "lab-resid" });
  const note = h("p", { class: "lab-note" });
  panel.append(models, eps.wrap, own, readout, resid, note);
  figure.querySelector(".privacy-controls")?.after(panel) ?? figure.append(panel);

  const draw = () => {
    const plot = svg();
    if (!plot) return;
    plot.querySelector(".lab-overlay")?.remove();
    plot.classList.toggle("is-modelled", state.model !== "guide");
    const g = s("g", { class: "lab-overlay", "aria-hidden": "true" });
    if (state.model !== "guide") {
      let d = "";
      for (let i = 0; i <= 64; i++) {
        const lx = x0 + ((x1 - x0) * i) / 64;
        d += `${i ? "L" : "M"}${xOf(lx).toFixed(1)} ${yOf(lineAt(state.model, lx)).toFixed(1)}`;
      }
      g.append(s("path", { d, class: `lab-line is-${state.model}` }));
      LOG_EPS.forEach((lx, i) => g.append(s("line", { x1: xOf(lx), x2: xOf(lx), y1: yOf(BUDGETS[i].auc), y2: yOf(lineAt(state.model, lx)), class: "lab-residual" })));
    }
    const x = xOf(logEps);
    const y = yOf(lineAt(state.model, logEps));
    g.append(s("line", { x1: x, x2: x, y1: PLOT.top, y2: PLOT.bottom, class: "lab-cursor-line" }), s("circle", { cx: x, cy: y, r: 7, class: "lab-marker" }));
    plot.append(g);
  };

  const update = () => {
    own.hidden = state.model !== "custom";
    const auc = lineAt(state.model, logEps);
    const e = Math.exp(logEps);
    eps.out.textContent = e < 1 ? e.toFixed(2) : e.toFixed(1);
    ownA.out.textContent = custom.a.toFixed(4);
    ownB.out.textContent = signed(custom.b * Math.LN2, 4);
    const fit = residuals(state.model);
    const best = residuals("loglinear");
    const quality = state.model === "guide"
      ? "passes through all three means"
      : `RMSE ${fit.rmse.toFixed(4)}${state.model === "custom" ? ` · best straight fit ${best.rmse.toFixed(4)}` : ` · R² ${fit.r2.toFixed(2)}`}`;
    const band = state.model === "guide" ? `<div><dt>Guide band</dt><dd>${three(lower(logEps))}–${three(upper(logEps))}</dd></div>` : "";
    readout.innerHTML = `<div><dt>AUC on the line</dt><dd><strong>${three(auc)}</strong></dd></div>${band}`
      + `<div><dt>vs non-private ${three(REFERENCE_AUC)}</dt><dd>${signed(auc - REFERENCE_AUC)} · ${((auc / REFERENCE_AUC) * 100).toFixed(1)}%</dd></div>`
      + `<div><dt>Fit to the means</dt><dd>${quality}</dd></div>`;
    resid.innerHTML = BUDGETS.map((b, i) => `<span>ε ${b.epsilon}: measured ${three(b.auc)} · line ${three(lineAt(state.model, LOG_EPS[i]))} <b>${signed(b.auc - lineAt(state.model, LOG_EPS[i]))}</b></span>`).join("");
    note.textContent = {
      guide: "The guide passes through each measured mean. Between them it is a visual interpolation, not a measurement.",
      loglinear: `Least squares on ln ε: AUC ≈ ${FITS.loglinear.a.toFixed(4)} + ${FITS.loglinear.b.toFixed(4)}·ln ε. Two parameters fitted to three means, so it describes this benchmark only.`,
      plateau: `Least squares on 1/ε: AUC ≈ ${FITS.plateau.a.toFixed(4)} − ${FITS.plateau.b.toFixed(4)}/ε. Its ceiling, ${FITS.plateau.a.toFixed(3)}, sits below the non-private ${three(REFERENCE_AUC)}, but that is an extrapolation from three points.`,
      custom: "Drag the two sliders to fit the line by eye, then compare your error with the least-squares line, or snap to it.",
    }[state.model];
    draw();
  };

  eps.input.addEventListener("input", () => { logEps = x0 + (Number(eps.input.value) / 1000) * (x1 - x0); update(); });
  ownA.input.addEventListener("input", () => { custom.a = Number(ownA.input.value); update(); });
  ownB.input.addEventListener("input", () => { custom.b = Number(ownB.input.value) / Math.LN2; update(); });
  snap.addEventListener("click", () => {
    custom.a = FITS.loglinear.a; custom.b = FITS.loglinear.b;
    ownA.input.value = String(custom.a); ownB.input.value = String(custom.b * Math.LN2);
    ownA.paint(); ownB.paint(); update();
  });
  // Pointing at the chart moves the slider too.
  root.addEventListener("privacyprobe", (event) => {
    const next = (event as CustomEvent<{ logEps: number }>).detail.logEps;
    if (next < x0 || next > x1) return;
    logEps = next;
    eps.input.value = String(Math.round(((logEps - x0) / (x1 - x0)) * 1000));
    eps.paint();
    update();
  });
  // privacyChart.ts redraws the plot when the axis changes; draw again on top.
  root.querySelector("[data-privacy-full-scale]")?.addEventListener("change", () => requestAnimationFrame(draw));
  update();
}

/* ---------------------------------------------------------- partitions -- */
function partitionLab(chart: HTMLElement) {
  const plot = chart.querySelector<SVGSVGElement>("svg");
  if (!plot || chart.querySelector(".lab-explorer")) return;
  const rows = [...chart.querySelectorAll<HTMLTableRowElement>("tbody tr")].map((row) => [...row.cells].map((cell) => parseFloat((cell.textContent ?? "").replace(/,/g, ""))));
  if (rows.length < 3) return;
  const P = rows.map((r) => r[0]);
  const spark = rows.map((r) => r[2]);
  const T1 = spark[0];
  const xOf = (p: number) => 70 + 120 * Math.log2(p);
  const yOf = (v: number) => 195 - (Math.min(1200, Math.max(0, v)) * 165) / 1200;
  const model = (p: number, s: number) => T1 / (s + (1 - s) / p);
  const rmse = (s: number) => Math.sqrt(P.reduce((acc, p, i) => acc + (spark[i] - model(p, s)) ** 2, 0) / P.length);
  let best = 0;
  for (let v = 0; v <= 1; v += 0.0005) if (rmse(v) < rmse(best)) best = v;
  let serial = 0.1;
  let parts = 3;

  const panel = h("div", { class: "lab-explorer", role: "group", "aria-label": "Fit a scaling curve to the Spark measurements" });
  panel.append(h("p", { class: "lab-title" }, "Simulate the scaling curve <span>Amdahl’s law</span>"));
  const pSlider = slider("Partitions", 0, 300, 1, Math.round((Math.log2(parts) / 3) * 300));
  const sSlider = slider("Serial fraction s", 0, 0.8, 0.005, serial);
  const snap = h("button", { type: "button", class: "lab-snap" }, "Snap to best fit");
  const readout = h("dl", { class: "lab-readout", "aria-live": "polite" });
  const resid = h("p", { class: "lab-resid" });
  const note = h("p", { class: "lab-note" }, "Throughput = T₁ / (s + (1 − s)/p), anchored at the measured 1-partition rate. Large residuals mean the curve does not describe the measurements well. Spark ran in local mode on one runner, so the levelling-off may reflect the runner’s CPU cores rather than serial work: s is a descriptive fit to four means, not a measured property, and nothing beyond 8 partitions is shown.");
  panel.append(pSlider.wrap, sSlider.wrap, snap, readout, resid, note);
  chart.querySelector(".chart-legend")?.after(panel);

  const update = () => {
    plot.querySelector(".lab-overlay")?.remove();
    const g = s("g", { class: "lab-overlay", "aria-hidden": "true" });
    let d = "";
    for (let i = 0; i <= 60; i++) { const p = 2 ** ((3 * i) / 60); d += `${i ? "L" : "M"}${xOf(p).toFixed(1)} ${yOf(model(p, serial)).toFixed(1)}`; }
    g.append(s("path", { d, class: "lab-line is-amdahl" }));
    P.forEach((p, i) => g.append(s("line", { x1: xOf(p), x2: xOf(p), y1: yOf(spark[i]), y2: yOf(model(p, serial)), class: "lab-residual" })));
    const v = model(parts, serial);
    g.append(s("line", { x1: xOf(parts), x2: xOf(parts), y1: 20, y2: 195, class: "lab-cursor-line" }), s("circle", { cx: xOf(parts), cy: yOf(v), r: 5, class: "lab-marker" }));
    plot.append(g);

    pSlider.out.textContent = parts.toFixed(parts < 2 ? 2 : 1);
    sSlider.out.textContent = serial.toFixed(3);
    const nearest = P.reduce((bi, p, i) => (Math.abs(Math.log2(p) - Math.log2(parts)) < Math.abs(Math.log2(P[bi]) - Math.log2(parts)) ? i : bi), 0);
    readout.innerHTML = `<div><dt>Curve at ${parts.toFixed(1)} partitions</dt><dd><strong>${grouped(v)}</strong> images/s</dd></div>`
      + `<div><dt>Speed-up vs 1 partition</dt><dd>${(v / T1).toFixed(2)}×</dd></div>`
      + `<div><dt>Nearest measurement</dt><dd>${P[nearest]} → ${grouped(spark[nearest])} images/s</dd></div>`
      + `<div><dt>Fit to the means</dt><dd>RMSE ${grouped(rmse(serial))} · best ${grouped(rmse(best))} at s = ${best.toFixed(3)}</dd></div>`;
    resid.innerHTML = P.map((p, i) => `<span>${p}: measured ${grouped(spark[i])} · curve ${grouped(model(p, serial))} <b>${signed(spark[i] - model(p, serial), 0)}</b></span>`).join("");
  };
  pSlider.input.addEventListener("input", () => { parts = 2 ** ((3 * Number(pSlider.input.value)) / 300); update(); });
  sSlider.input.addEventListener("input", () => { serial = Number(sSlider.input.value); update(); });
  snap.addEventListener("click", () => { serial = best; sSlider.input.value = String(best); sSlider.paint(); update(); });
  update();
}

/* ------------------------------------------------------------ EdgeAuth -- */
function edgeLab(plot: SVGSVGElement) {
  const figure = plot.closest<HTMLElement>("figure");
  if (!figure || figure.querySelector(".lab-explorer")) return;
  const rows = [...figure.querySelectorAll<HTMLTableRowElement>("tbody tr")].map((row) => {
    const [name, frr, ci] = [...row.cells].map((cell) => cell.textContent?.trim() ?? "");
    const [lo, hi] = ci.replace(/%/g, "").split(/[–-]/).map(Number);
    return { name, rate: parseFloat(frr) / 100, lo: lo / 100, hi: hi / 100 };
  });
  if (!rows.length) return;
  let perDay = 6;
  const panel = h("div", { class: "lab-explorer", role: "group", "aria-label": "Expected owner lock-outs at a chosen usage" });
  panel.append(h("p", { class: "lab-title" }, "What would an owner notice? <span>at target FAR 0.1%</span>"));
  const use = slider("Unlocks a day", 1, 30, 1, perDay);
  const bars = h("div", { class: "lab-bars", "aria-live": "polite" });
  const note = h("p", { class: "lab-note" }, "Arithmetic on the LFW rates: it assumes every attempt behaves like an independent LFW verification at the calibrated threshold. Real door use (light, pose, retries) will differ, and no Raspberry Pi measurement exists yet.");
  panel.append(use.wrap, bars, note);
  (figure.querySelector("figcaption") ?? figure.lastElementChild)?.before(panel);
  const update = () => {
    use.out.textContent = String(perDay);
    const month = perDay * 30;
    const most = Math.max(...rows.map((r) => r.hi * month));
    bars.innerHTML = rows.map((r) => {
      const daily = 1 - (1 - r.rate) ** perDay;
      return `<div class="lab-bar"><span>${r.name}</span><b>≈${(r.rate * month).toFixed(1)} a month</b>`
        + `<i style="--w:${((r.rate * month) / most) * 100}%;--lo:${((r.lo * month) / most) * 100}%;--hi:${((r.hi * month) / most) * 100}%"></i>`
        + `<small>interval ${(r.lo * month).toFixed(1)}–${(r.hi * month).toFixed(1)} · ${(daily * 100).toFixed(1)}% chance of at least one a day</small></div>`;
    }).join("");
  };
  use.input.addEventListener("input", () => { perDay = Number(use.input.value); update(); });
  update();
}

/* ---------------------------------------------------- TensorFlow input -- */
function inputLab(group: HTMLElement) {
  if (group.nextElementSibling?.classList.contains("lab-explorer")) return;
  const rates = [...group.querySelectorAll(".bar-row")].map((row) => ({ name: row.querySelector("span")?.textContent ?? "", rate: parseFloat((row.querySelector("b")?.textContent ?? "").replace(/,/g, "")) }));
  if (rates.length !== 2 || rates.some((r) => !r.rate)) return;
  const panel = h("div", { class: "lab-explorer", role: "group", "aria-label": "Input reading time for a dataset size" });
  panel.append(h("p", { class: "lab-title" }, "Scale the dataset <span>input reading only</span>"));
  const size = slider("Images", 0, 1000, 1, 0);
  const readout = h("dl", { class: "lab-readout", "aria-live": "polite" });
  const note = h("p", { class: "lab-note" }, "One pass at each measured input rate. In the measured training run the epoch barely moved (8.68 s → 8.54 s) because model compute, not input, was the bottleneck.");
  panel.append(size.wrap, readout, note);
  group.after(panel);
  const update = () => {
    const n = Math.round(3670 * 10 ** ((Number(size.input.value) / 1000) * Math.log10(1e7 / 3670)));
    size.out.textContent = grouped(n);
    const [a, b] = rates.map((r) => n / r.rate);
    readout.innerHTML = rates.map((r, i) => `<div><dt>${r.name}</dt><dd><strong>${duration([a, b][i])}</strong></dd></div>`).join("")
      + `<div><dt>Saved per pass</dt><dd>${duration(a - b)} (${(a / b).toFixed(2)}×)</dd></div>`;
  };
  size.input.addEventListener("input", update);
  update();
}

let started = false;
export function initChartLab(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  document.querySelectorAll<HTMLElement>("[data-privacy-chart]").forEach(privacyLab);
  document.querySelectorAll<HTMLElement>(".partition-chart").forEach(partitionLab);
  document.querySelectorAll<SVGSVGElement>("svg[data-frr-chart]").forEach(edgeLab);
  document.querySelectorAll<HTMLElement>(".bar-compare").forEach((group) => {
    if (/TensorFlow input/i.test(group.querySelector(".chart-label")?.textContent ?? "")) inputLab(group);
  });
}
