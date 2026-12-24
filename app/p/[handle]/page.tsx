import { notFound } from "next/navigation";
import { getDataset } from "@/lib/ledger/data";
import { statsFor, weight, points } from "@/lib/ledger/scoring";
import type { Prediction } from "@/lib/ledger/types";
import { GradeBadge, Gravity, Strip, pct } from "@/components/ledger";

const CONV = { 1: "Aside", 2: "Considered", 3: "Staked" } as const;

function Card({ p }: { p: Prediction }) {
  const tone = p.outcome === "hit" ? "border-l-[#3F8F45] bg-[#3F8F45]/8" : p.outcome === "miss" ? "border-l-[#C2413A] bg-[#C2413A]/8" : "border-l-purple bg-white";
  return (
    <li className={`rounded-xl border-l-8 p-4 ring-1 ring-ink/10 ${tone}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold">{p.claim}</p>
        {p.outcome !== "open" && <Gravity value={points(p)} />}
      </div>
      <p className="mt-1 text-sm italic text-ink/65">“{p.source.quote}”</p>
      <p className="mt-1 text-xs"><a href={p.source.url} target="_blank" rel="noreferrer" className="text-purple underline">Source</a> · said {p.madeAt}
        {p.evidence?.map((e, i) => <span key={e.url}> · <a href={e.url} target="_blank" rel="noreferrer" className="text-purple underline">Outcome evidence{p.evidence!.length > 1 ? ` ${i + 1}` : ""}</a></span>)}</p>
      {p.notes && <details className="mt-1 text-xs text-ink/65"><summary className="cursor-pointer font-semibold">Caveats</summary><p className="mt-1">{p.notes}</p></details>}
      <div className="mt-2 flex flex-wrap gap-2 text-xs">
        <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-ink/10">{p.confidence === null ? "no % given" : `${p.confidence}% ${p.confidenceBasis === "inferred" ? "(inferred)" : "sure"}`}</span>
        <span className="rounded-md bg-purple-light/25 px-2 py-0.5 text-purple">{CONV[p.conviction]}</span>
        <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-ink/10">Stakes {p.importance}/5</span>
        <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-ink/10">{p.baseline === null ? "odds unknown" : `consensus ${Math.round(p.baseline * 100)}%`}</span>
        <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-ink/10">{p.topic}</span>
        <span className="ml-auto text-ink/55">{p.outcome === "open" ? `resolves ${p.deadline}` : `${p.outcome.toUpperCase()} · ${p.deadline}`}</span>
      </div>
    </li>
  );
}

export default async function Person({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const { speakers, predictions, isSample } = getDataset();
  const s = speakers.find((x) => x.handle === handle);
  if (!s) return notFound();
  const preds = predictions.filter((p) => p.speaker === handle);
  const st = statsFor(preds);
  const open = preds.filter((p) => p.outcome === "open").sort((a, b) => weight(b) - weight(a));
  const done = preds.filter((p) => p.outcome === "hit" || p.outcome === "miss").sort((a, b) => Math.abs(points(b)) - Math.abs(points(a)));
  const Stat = ({ k, v }: { k: string; v: React.ReactNode }) => (
    <div className="rounded-xl bg-white p-3 ring-1 ring-ink/10"><div className="text-xs font-bold uppercase tracking-wide text-ink/50">{k}</div><div className="font-heading text-2xl font-extrabold">{v}</div></div>
  );
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <GradeBadge grade={st.grade} provisional={st.provisional} />
        <div><h1 className="font-heading text-3xl font-extrabold text-purple">{s.name}</h1><p className="text-ink/60">{s.role}{isSample ? " · sample data" : ""}</p></div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat k="Record" v={`${st.hits}–${st.misses}`} /><Stat k="Hit rate" v={pct(st.hitRate)} />
        <Stat k="Calibration" v={st.calibration ?? "—"} /><Stat k="Gravity" v={<Gravity value={st.gravity} />} />
      </div>
      <Strip preds={preds} />
      <section className="space-y-3">
        <h2 className="font-heading text-xl font-extrabold">Open predictions ({open.length})</h2>
        <p className="text-sm text-ink/60">Heaviest first. This is what to watch.</p>
        <ul className="space-y-3">{open.map((p) => <Card key={p.id} p={p} />)}</ul>
      </section>
      <section className="space-y-3">
        <h2 className="font-heading text-xl font-extrabold">Track record ({done.length})</h2>
        <ul className="space-y-3">{done.map((p) => <Card key={p.id} p={p} />)}</ul>
      </section>
    </div>
  );
}
