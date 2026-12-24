import type { Prediction, Speaker, Topic, Conviction, Outcome } from "./types";

/** SAMPLE DATA ONLY. Fictional people and made-up claims, used to show the UI and test scoring.
 *  Real data comes from the ingestion pipeline (scripts/ingest) and must carry a real source URL + verbatim quote. */
export const SAMPLE_SPEAKERS: Speaker[] = [
  { handle: "casey_vector", name: "Casey Vector", role: "Podcast host · AI" },
  { handle: "morgan_lane", name: "Morgan Lane", role: "VC · Consumer tech" },
  { handle: "riley_okafor", name: "Riley Okafor", role: "Market strategist" },
  { handle: "dana_whitlock", name: "Dana Whitlock", role: "Futurist · Keynote speaker" },
  { handle: "sam_tanaka", name: "Sam Tanaka", role: "Fashion analyst" },
  { handle: "jules_ferrand", name: "Jules Ferrand", role: "Science journalist" },
];

type Row = [string, string, string, string, Topic, number | null, Conviction, 1 | 2 | 3 | 4 | 5, number | null, Outcome, string];
// speaker, claim, madeAt, deadline, topic, confidence, conviction, importance, baseline, outcome, quote
const rows: Row[] = [
  ["casey_vector","A frontier lab ships an agent that does a full workday unsupervised","2024-01-10","2025-06-30","ai",70,3,5,0.35,"hit","I'd put my name on it: a full-workday agent by mid-2025."],
  ["casey_vector","Open-weight model matches the top closed model on major benchmarks","2024-03-02","2025-03-01","ai",60,2,4,0.45,"hit","Open weights will catch up inside a year."],
  ["casey_vector","Humanoid robots in 10,000 homes","2024-02-15","2025-12-31","tech",50,2,4,0.2,"miss","Ten thousand homes, easy."],
  ["casey_vector","AI model wins a gold medal at the math olympiad","2024-05-01","2025-12-31","ai",65,3,4,0.3,"hit","Gold, I guarantee it."],
  ["casey_vector","Full self-driving approved for unsupervised use nationwide","2024-04-04","2025-12-31","tech",40,1,3,0.15,"miss","Eh, probably nationwide by next year."],
  ["casey_vector","Smartphone makers ship on-device 70B-class models","2024-06-20","2026-06-30","ai",55,2,3,0.5,"open","On-device big models are coming."],
  ["casey_vector","A single AI system co-authors a peer-reviewed major discovery","2025-03-01","2026-12-31","science",60,3,5,0.3,"open","I'll stake my credibility on it."],
  ["morgan_lane","Consumer AI app reaches 1 billion weekly users","2024-01-20","2025-12-31","ai",60,2,4,0.4,"hit","A billion weekly users is plausible by 2025."],
  ["morgan_lane","A major social app is banned in the US","2024-03-10","2025-09-30","politics",45,1,3,0.3,"miss","Just a feeling, but ban incoming."],
  ["morgan_lane","Smart glasses outsell VR headsets","2024-05-05","2025-12-31","tech",55,2,3,0.45,"hit","Glasses beat headsets."],
  ["morgan_lane","Three AI-native startups reach $100M ARR within 2 years","2024-02-02","2026-02-28","ai",70,2,3,0.55,"hit","Three, minimum."],
  ["morgan_lane","Direct-to-consumer brand IPO market reopens","2024-07-01","2025-12-31","markets",50,1,2,0.5,"miss","Eventually the window opens."],
  ["morgan_lane","A top-10 software company is replaced by an AI-first rival","2025-02-01","2026-12-31","tech",40,2,5,0.1,"open","The disruption story is real this time."],
  ["riley_okafor","Broad equity index closes the year +15%","2024-01-05","2025-01-02","markets",75,2,4,0.35,"hit","I see +15 with 75% odds."],
  ["riley_okafor","Ten-year yield below 3.5%","2024-02-12","2025-06-30","markets",70,2,4,0.3,"miss","Below 3.5, comfortably."],
  ["riley_okafor","Gold above $2,800","2024-04-18","2025-12-31","markets",60,2,3,0.4,"hit","Gold passes 2,800."],
  ["riley_okafor","US recession declared","2024-03-01","2025-12-31","markets",65,3,5,0.3,"miss","I guarantee a recession within two years."],
  ["riley_okafor","Bitcoin above $150k","2024-09-01","2026-06-30","markets",35,1,3,0.15,"miss","Throwing it out there: 150k."],
  ["riley_okafor","Oil under $55","2025-04-01","2026-12-31","markets",45,2,3,0.25,"open","Oil is headed to the fifties."],
  ["dana_whitlock","Fully autonomous taxis in 50 US cities","2023-11-01","2025-11-01","tech",90,3,5,0.1,"miss","I guarantee it. Fifty cities."],
  ["dana_whitlock","Quantum computer breaks RSA-2048","2024-01-01","2025-12-31","science",80,3,5,0.02,"miss","It's certain. Encryption is done."],
  ["dana_whitlock","Lab-grown meat on supermarket shelves in 20 countries","2023-12-01","2025-12-31","science",85,3,4,0.1,"miss","Absolutely, twenty countries."],
  ["dana_whitlock","AI passes a PhD qualifying exam","2024-02-01","2025-08-31","ai",70,2,3,0.5,"hit","It will, no question."],
  ["dana_whitlock","Fusion net-energy power plant online","2024-06-01","2026-12-31","science",75,3,5,0.03,"open","Guaranteed by 2026."],
  ["sam_tanaka","Wide-leg silhouettes outsell skinny cuts","2024-01-15","2025-01-31","fashion",70,2,2,0.5,"hit","Wide leg takes over."],
  ["sam_tanaka","Resale becomes 30% of luxury sales","2024-02-20","2026-02-28","fashion",55,2,3,0.3,"miss","Thirty percent through resale."],
  ["sam_tanaka","A tech company launches a mainstream fashion line","2024-05-12","2025-12-31","fashion",45,1,2,0.4,"hit","Tech x fashion finally sticks."],
  ["sam_tanaka","Gorpcore fades from top-10 trend lists","2024-08-01","2025-08-31","fashion",60,2,1,0.5,"hit","Gorpcore is done by next summer."],
  ["sam_tanaka","Mega-brand buys a 100-year-old fashion house","2025-01-10","2026-09-30","fashion",50,2,3,0.3,"open","Consolidation continues."],
  ["jules_ferrand","A GLP-1 pill reaches mass market","2024-02-01","2025-12-31","science",70,2,4,0.55,"hit","Oral GLP-1 by 2025."],
  ["jules_ferrand","Gene-edited therapy for a common disease approved","2024-03-15","2025-12-31","science",55,2,4,0.35,"hit","First common-disease edit approved."],
  ["jules_ferrand","Lunar landing by a private crewed mission","2024-04-01","2026-06-30","science",40,2,4,0.2,"open","Private crewed landing by mid-2026."],
  ["jules_ferrand","Alzheimer's blood test in routine use","2024-06-01","2025-12-31","science",65,2,3,0.5,"miss","Routine soon."],
];

export const SAMPLE_PREDICTIONS: Prediction[] = rows.map((r, i) => ({
  id: `s${i + 1}`, speaker: r[0], claim: r[1], madeAt: r[2], deadline: r[3], topic: r[4],
  confidence: r[5], conviction: r[6], importance: r[7], baseline: r[8], outcome: r[9],
  source: { title: "Sample episode (fictional)", url: "#sample", quote: r[10] },
}));
