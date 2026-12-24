import type { Grade, Stats } from "@/lib/ledger/scoring";
import { weight } from "@/lib/ledger/scoring";
import type { Prediction } from "@/lib/ledger/types";

export const GRADE_STYLE: Record<Grade, string> = {
  A: "bg-[#3F8F45] text-white", B: "bg-[#8CC084] text-ink", C: "bg-[#D9A400] text-ink",
  D: "bg-[#E2823A] text-white", F: "bg-[#C2413A] text-white",
};

export function GradeBadge({ grade, provisional }: { grade: Grade | null; provisional?: boolean }) {
  if (!grade) return <span className="text-ink/40">—</span>;
  return (
    <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl font-heading text-xl font-extrabold ${GRADE_STYLE[grade]} ${provisional ? "opacity-60 ring-2 ring-dashed ring-ink/40" : ""}`}
      title={provisional ? "Provisional: fewer than 5 resolved predictions" : "Weighted accuracy grade"}>
      {grade}
    </span>
  );
}

/** One dot per prediction. Green hit, red miss, hollow open. Bigger dot = heavier prediction. */
export function Strip({ preds }: { preds: Prediction[] }) {
  const sorted = [...preds].sort((a, b) => a.deadline.localeCompare(b.deadline));
  return (
    <div className="flex flex-wrap items-center gap-1" aria-label="Prediction record">
      {sorted.map((p) => {
        const size = 8 + Math.min(14, weight(p) * 6);
        const cls = p.outcome === "hit" ? "bg-[#3F8F45]" : p.outcome === "miss" ? "bg-[#C2413A]"
          : p.outcome === "open" ? "border-2 border-purple bg-transparent" : "bg-void";
        return <span key={p.id} className={`inline-block rounded-full ${cls}`} style={{ width: size, height: size }} title={`${p.claim} (${p.outcome})`} />;
      })}
    </div>
  );
}

export function Gravity({ value }: { value: number }) {
  const pos = value >= 0;
  return <span className={`font-heading text-lg font-extrabold tabular-nums ${pos ? "text-green" : "text-false"}`}>{pos ? "+" : ""}{value.toFixed(1)}</span>;
}

export function pct(n: number | null) { return n === null ? "—" : `${Math.round(n * 100)}%`; }
export type { Stats };
