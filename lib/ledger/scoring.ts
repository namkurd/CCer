import type { Conviction, Prediction } from "./types";

const CONVICTION_W: Record<Conviction, number> = { 1: 0.5, 2: 1, 3: 2 };
export const MIN_MONTHS_OUT = 6;

export const weight = (p: Pick<Prediction, "conviction" | "importance">) =>
  CONVICTION_W[p.conviction] * (p.importance / 3);

/** Points for one resolved prediction.
 *  Hit  = +weight * surprise, where surprise = 1 - baseline (a hit on a long shot is worth more; unknown baseline = 0.5).
 *  Miss = -weight * confidence (being wrong while sure costs more; unknown confidence = 0.7). */
export function points(p: Prediction): number {
  if (p.outcome !== "hit" && p.outcome !== "miss") return 0;
  const w = weight(p);
  if (p.outcome === "hit") return w * (1 - (p.baseline ?? 0.5));
  return -w * ((p.confidence ?? 70) / 100);
}

export function monthsBetween(a: string, b: string) {
  return (new Date(b).getTime() - new Date(a).getTime()) / (1000 * 60 * 60 * 24 * 30.44);
}
export const isLongRange = (p: Pick<Prediction, "madeAt" | "deadline">) => monthsBetween(p.madeAt, p.deadline) >= MIN_MONTHS_OUT;

export type Grade = "A" | "B" | "C" | "D" | "F";

export type Stats = {
  resolved: number; hits: number; misses: number; open: number;
  hitRate: number | null;
  weightedHitRate: number | null;   // shrunk toward 50% so small samples can't top the board
  gravity: number;                  // sum of points
  calibration: number | null;       // 0-100, from Brier over predictions with a confidence; 50 = coin flip
  grade: Grade | null;
  provisional: boolean;             // fewer than 5 resolved
};

export function gradeFor(wRate: number): Grade {
  return wRate >= 0.75 ? "A" : wRate >= 0.62 ? "B" : wRate >= 0.5 ? "C" : wRate >= 0.38 ? "D" : "F";
}

export function statsFor(preds: Prediction[]): Stats {
  const res = preds.filter((p) => p.outcome === "hit" || p.outcome === "miss");
  const hits = res.filter((p) => p.outcome === "hit");
  const wTotal = res.reduce((s, p) => s + weight(p), 0);
  const wHit = hits.reduce((s, p) => s + weight(p), 0);
  const withConf = res.filter((p) => p.confidence !== null);
  const brier = withConf.length
    ? withConf.reduce((s, p) => s + ((p.confidence! / 100 - (p.outcome === "hit" ? 1 : 0)) ** 2), 0) / withConf.length
    : null;
  const wRate = res.length ? (wHit + 1) / (wTotal + 2) : null; // prior worth 2 weight units at 50%
  return {
    resolved: res.length, hits: hits.length, misses: res.length - hits.length,
    open: preds.filter((p) => p.outcome === "open").length,
    hitRate: res.length ? hits.length / res.length : null,
    weightedHitRate: wRate,
    gravity: Math.round(res.reduce((s, p) => s + points(p), 0) * 100) / 100,
    calibration: brier === null ? null : Math.max(0, Math.min(100, Math.round(100 * (1 - brier / 0.25)))),
    grade: wRate === null ? null : gradeFor(wRate),
    provisional: res.length < 5,
  };
}
