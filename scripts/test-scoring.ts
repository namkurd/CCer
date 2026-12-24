import assert from "node:assert/strict";
import { points, statsFor, isLongRange, weight } from "../lib/ledger/scoring";
import { SAMPLE_PREDICTIONS } from "../lib/ledger/sample";
import type { Prediction } from "../lib/ledger/types";

const base: Prediction = { id: "x", speaker: "a", claim: "c", madeAt: "2024-01-01", deadline: "2025-01-01", topic: "tech",
  confidence: 80, conviction: 3, importance: 3, baseline: 0.1, outcome: "hit", source: { title: "", url: "", quote: "" } };
assert.equal(weight(base), 2);
assert.equal(points(base), 2 * 0.9);                          // long shot hit pays well
assert.equal(points({ ...base, outcome: "miss" }), -2 * 0.8); // confident miss costs
assert.equal(points({ ...base, outcome: "open" }), 0);
assert.ok(isLongRange(base) && !isLongRange({ ...base, deadline: "2024-05-01" }));
const s = statsFor([base]);
assert.equal(s.provisional, true);
assert.ok(s.weightedHitRate! < 0.9, "single hit must be shrunk toward 50%");
assert.ok(SAMPLE_PREDICTIONS.every(isLongRange), "sample data respects the 6-month rule");
console.log("scoring ok");
