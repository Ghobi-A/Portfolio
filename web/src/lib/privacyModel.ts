/*
 * Lines through the three measured privacy settings, shared by the hover probe
 * (chartHover.ts) and the explorer sliders (chartLab.ts).
 *
 *  guide    the drawn monotone guide: passes through every measured mean.
 *  loglinear  least-squares fit, AUC = a + b·ln ε.
 *  plateau  least-squares fit, AUC = a − b/ε (rises, then levels off).
 *  custom   the visitor's own line, AUC = a + b·ln ε, set with sliders.
 *
 * Two-parameter fits to three means are descriptive summaries of this one
 * benchmark, not models of privacy and utility; the explorer says so.
 */
import { BUDGETS } from "./bench";

export type LineModel = "guide" | "loglinear" | "plateau" | "custom";

/** Monotone cubic Hermite (Fritsch–Carlson), the construction privacyChart.ts draws. */
export function monotone(xs: number[], ys: number[]) {
  const n = xs.length;
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) => {
    if (i === 0) return d[0];
    if (i === n - 1) return d[n - 2];
    if (d[i - 1] * d[i] <= 0) return 0;
    const a = xs[i] - xs[i - 1];
    const b = xs[i + 1] - xs[i];
    return (3 * (a + b)) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]);
  });
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

export const LOG_EPS = BUDGETS.map((b) => Math.log(Number(b.epsilon)));
const AUC = BUDGETS.map((b) => b.auc);
export const guide = monotone(LOG_EPS, AUC);
export const upper = monotone(LOG_EPS, BUDGETS.map((b) => b.high));
export const lower = monotone(LOG_EPS, BUDGETS.map((b) => b.low));

/** Ordinary least squares of y on a transformed x. */
function ols(xs: number[], ys: number[]) {
  const mx = xs.reduce((s, v) => s + v, 0) / xs.length;
  const my = ys.reduce((s, v) => s + v, 0) / ys.length;
  const sxx = xs.reduce((s, v) => s + (v - mx) ** 2, 0);
  const sxy = xs.reduce((s, v, i) => s + (v - mx) * (ys[i] - my), 0);
  const b = sxy / sxx;
  return { a: my - b * mx, b };
}
const logFit = ols(LOG_EPS, AUC);
const invFit = ols(BUDGETS.map((b) => 1 / Number(b.epsilon)), AUC);
export const FITS = {
  loglinear: { a: logFit.a, b: logFit.b },
  /** AUC = a − b/ε: `a` is the level the fit approaches (an extrapolation). */
  plateau: { a: invFit.a, b: -invFit.b },
};

/** The visitor's own line, AUC = a + b·ln ε. Starts away from the best fit. */
export const custom = { a: 0.935, b: 0.0 };

export const state = { model: "guide" as LineModel };

/** AUC on a line at ln ε. */
export function lineAt(model: LineModel, logEps: number): number {
  switch (model) {
    case "loglinear": return FITS.loglinear.a + FITS.loglinear.b * logEps;
    case "plateau": return FITS.plateau.a - FITS.plateau.b / Math.exp(logEps);
    case "custom": return custom.a + custom.b * logEps;
    default: return guide(logEps);
  }
}

/** Residuals (measured − line) at the three measured settings, and their RMSE. */
export function residuals(model: LineModel) {
  const r = LOG_EPS.map((x, i) => AUC[i] - lineAt(model, x));
  const rmse = Math.sqrt(r.reduce((s, v) => s + v * v, 0) / r.length);
  const my = AUC.reduce((s, v) => s + v, 0) / AUC.length;
  const tot = AUC.reduce((s, v) => s + (v - my) ** 2, 0);
  const r2 = 1 - r.reduce((s, v) => s + v * v, 0) / tot;
  return { r, rmse, r2 };
}

export const MODEL_LABEL: Record<LineModel, string> = {
  guide: "Trend guide",
  loglinear: "Log-linear fit",
  plateau: "Plateau fit",
  custom: "Your line",
};
