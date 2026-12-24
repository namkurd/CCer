import fs from "node:fs";
import path from "node:path";
import type { Dataset, Prediction, Speaker } from "./types";
import { SAMPLE_PREDICTIONS, SAMPLE_SPEAKERS } from "./sample";

type Raw = {
  speaker: string; speaker_role: string; claim: string; quote: string; source_url: string; source_title: string;
  made_at: string; deadline: string; topic: Prediction["topic"]; confidence: number | null; confidence_basis: "stated" | "inferred" | "none";
  conviction: Prediction["conviction"]; importance: Prediction["importance"]; baseline: number | null;
  outcome: Prediction["outcome"]; outcome_evidence: { url: string; quote: string; published: string }[]; notes: string;
};

const handleOf = (name: string) => name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

/** Loads data/predictions.json (output of `pnpm ledger:merge`); falls back to labelled sample data. */
export function getDataset(): Dataset {
  const file = path.join(process.cwd(), "data/predictions.json");
  if (!fs.existsSync(file)) return { speakers: SAMPLE_SPEAKERS, predictions: SAMPLE_PREDICTIONS, isSample: true };
  const raw = JSON.parse(fs.readFileSync(file, "utf8")) as Raw[];
  const speakers = new Map<string, Speaker>();
  const predictions: Prediction[] = raw.map((r, i) => {
    const handle = handleOf(r.speaker);
    if (!speakers.has(handle)) speakers.set(handle, { handle, name: r.speaker, role: r.speaker_role });
    return {
      id: `r${i + 1}`, speaker: handle, claim: r.claim, madeAt: r.made_at, deadline: r.deadline, topic: r.topic,
      confidence: r.confidence, conviction: r.conviction, importance: r.importance, baseline: r.baseline, outcome: r.outcome,
      source: { title: r.source_title, url: r.source_url, quote: r.quote },
      evidence: r.outcome_evidence, notes: r.notes, confidenceBasis: r.confidence_basis,
    };
  });
  return { speakers: [...speakers.values()], predictions, isSample: false };
}
