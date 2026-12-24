export type Topic = "tech" | "ai" | "markets" | "science" | "culture" | "fashion" | "politics";
/** How hard the speaker leaned on it. 1 = flippant aside, 2 = considered view, 3 = staked ("I guarantee", "bet my name"). */
export type Conviction = 1 | 2 | 3;
export type Outcome = "hit" | "miss" | "void" | "open";

export type Prediction = {
  id: string;
  speaker: string;          // handle
  claim: string;
  madeAt: string;           // YYYY-MM-DD
  deadline: string;         // YYYY-MM-DD, must be >= 6 months after madeAt
  topic: Topic;
  confidence: number | null; // 1..99 as stated or inferred
  conviction: Conviction;
  importance: 1 | 2 | 3 | 4 | 5; // how big a deal the claim is
  baseline: number | null;   // 0..1 consensus/base-rate probability at the time; null = unknown
  outcome: Outcome;
  source: { title: string; url: string; quote: string };
  evidence?: { url: string; quote: string; published: string }[];
  notes?: string;
  confidenceBasis?: "stated" | "inferred" | "none";
};

export type Speaker = { handle: string; name: string; role: string };
export type Dataset = { speakers: Speaker[]; predictions: Prediction[]; isSample: boolean };
