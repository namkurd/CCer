import Link from "next/link";
import { getDataset } from "@/lib/ledger/data";
import { statsFor } from "@/lib/ledger/scoring";
import { GradeBadge, Gravity, Strip, pct } from "@/components/ledger";

export default function Home() {
  const { speakers, predictions, isSample } = getDataset();
  const rows = speakers.map((s) => {
    const preds = predictions.filter((p) => p.speaker === s.handle);
    return { s, preds, st: statsFor(preds) };
  }).sort((a, b) => Number(b.st.resolved >= 3) - Number(a.st.resolved >= 3) || b.st.gravity - a.st.gravity);

  return (
    <div className="space-y-6">
      {isSample ? (
        <div className="rounded-xl bg-contested/20 px-4 py-2 text-sm font-semibold">SAMPLE DATA: fictional people and made-up claims.</div>
      ) : (
        <div className="rounded-xl bg-white px-4 py-2 text-sm ring-1 ring-ink/10">
          <b>Early proof of concept.</b> {predictions.length} sourced predictions from {speakers.length} people. A small, uneven sample
          (heavy on AI, markets and Musk), not a ranking of who is best. Every quote was re-checked against its source page. People with fewer than 3 resolved predictions are listed last. Open a profile for evidence and caveats.
        </div>
      )}
      <section>
        <h1 className="font-heading text-4xl font-extrabold text-purple">Who&apos;s full of it?</h1>
        <p className="mt-2 max-w-2xl text-ink/75">
          Predictions made out loud, 6+ months ahead, then checked. Heavier calls count more: staking your name, bigger stakes,
          and long shots that land all score higher. Confident misses cost more.
        </p>
      </section>

      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink/10">
        <div className="hidden grid-cols-[2.5rem_3rem_1fr_5rem_5rem_5rem] gap-3 border-b border-ink/10 px-4 py-2 text-xs font-bold uppercase tracking-wide text-ink/50 md:grid">
          <span>#</span><span>Grade</span><span>Forecaster</span><span className="text-right">Record</span><span className="text-right">Calibr.</span><span className="text-right">Gravity</span>
        </div>
        {rows.map(({ s, preds, st }, i) => (
          <Link key={s.handle} href={`/p/${s.handle}`} className="grid grid-cols-[2rem_3rem_1fr] items-center gap-3 border-b border-ink/5 px-4 py-3 last:border-0 hover:bg-cream/60 md:grid-cols-[2.5rem_3rem_1fr_5rem_5rem_5rem]">
            <span className="font-heading text-lg font-extrabold text-ink/40">{i + 1}</span>
            <GradeBadge grade={st.grade} provisional={st.provisional} />
            <div className="min-w-0 space-y-1.5">
              <div><span className="font-heading text-lg font-extrabold">{s.name}</span> <span className="text-sm text-ink/55">{s.role}</span></div>
              <Strip preds={preds} />
              <div className="text-xs text-ink/55 md:hidden">{st.hits}–{st.misses} · cal {st.calibration ?? "—"} · {st.open} open</div>
            </div>
            <span className="hidden text-right tabular-nums md:block"><b>{st.hits}–{st.misses}</b><br /><span className="text-xs text-ink/55">{pct(st.hitRate)} · {st.open} open</span></span>
            <span className="hidden text-right font-heading text-lg font-extrabold tabular-nums md:block">{st.calibration ?? "—"}</span>
            <span className="hidden text-right md:block"><Gravity value={st.gravity} /></span>
          </Link>
        ))}
      </div>
      <Legend />
    </div>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink/60">
      <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[#3F8F45]" />hit</span>
      <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[#C2413A]" />miss</span>
      <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full border-2 border-purple" />still open</span>
      <span>Bigger dot = heavier call</span>
      <span>Dashed grade = fewer than 5 resolved</span>
      <Link href="/about" className="underline">How scoring works</Link>
    </div>
  );
}
