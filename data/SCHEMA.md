# Raw prediction record (one JSON array per file in data/raw/)
{
  "speaker": "Full Name",                 // real, named public person
  "speaker_role": "short role",
  "claim": "neutral one-line restatement",
  "quote": "EXACT words from the page, copied character for character",
  "source_url": "page you actually fetched and read",
  "source_title": "...",
  "made_at": "YYYY-MM-DD",               // publish date of the source, confirmed on the page
  "deadline": "YYYY-MM-DD",              // explicit or clearly implied; must be >= 6 months after made_at
  "topic": "tech|ai|markets|science|culture|fashion|politics",
  "confidence": 1-99 | null,             // only if stated as % / odds, or clear language: "guarantee/certain"=95, flat "will"=85, "likely/probably"=70. else null
  "confidence_basis": "stated|inferred|none",
  "conviction": 1|2|3,                   // 1 flippant aside, 2 considered view, 3 staked ("I guarantee", "bet my name")
  "importance": 1-5,                     // how big a deal the outcome is
  "baseline": 0-1 | null,                // consensus/base-rate at the time, only if you can cite it; else null
  "outcome": "hit|miss|void|open",       // open only if deadline is still in the future (today is 2026-12-24)
  "outcome_evidence": [{"url": "...", "quote": "exact words", "published": "YYYY-MM-DD"}],  // required for hit/miss/void
  "notes": ""
}
