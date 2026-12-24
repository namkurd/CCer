/** Usage: pnpm ledger:merge
 *  Reads data/raw/*.json, re-fetches each source_url, checks the quote appears verbatim,
 *  enforces the 6-month rule, and writes data/predictions.json (+ data/rejected.json with reasons). */
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { z } from "zod";

const rec = z.object({
  speaker: z.string().min(2), speaker_role: z.string().default(""),
  claim: z.string().min(5), quote: z.string().min(8),
  source_url: z.string().url(), source_title: z.string().default(""),
  made_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  topic: z.enum(["tech", "ai", "markets", "science", "culture", "fashion", "politics"]),
  confidence: z.number().int().min(1).max(99).nullable().default(null),
  confidence_basis: z.enum(["stated", "inferred", "none"]).default("none"),
  conviction: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  importance: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  baseline: z.number().min(0).max(1).nullable().default(null),
  outcome: z.enum(["hit", "miss", "void", "open"]),
  outcome_evidence: z.array(z.object({ url: z.string(), quote: z.string().default(""), published: z.string().default("") })).default([]),
  notes: z.string().default(""),
});

const norm = (s: string) =>
  s.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")
    .replace(/&#?\w+;/g, (m) => ({ "&amp;": "&", "&quot;": '"', "&#39;": "'", "&rsquo;": "'", "&lsquo;": "'", "&ldquo;": '"', "&rdquo;": '"', "&nbsp;": " " } as Record<string, string>)[m] ?? " ")
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ").toLowerCase();

const cache = new Map<string, string | null>();
function curl(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    execFile("curl", ["-sL", "--compressed", "-m", "25", "-A", "Mozilla/5.0 (compatible; LedgerVerifier/0.1)", "-w", "\n%{http_code}", url],
      { maxBuffer: 40 * 1024 * 1024 }, (err, out) => {
        if (err) return resolve(null);
        const i = out.lastIndexOf("\n"); const code = Number(out.slice(i + 1));
        resolve(code >= 200 && code < 300 ? norm(out.slice(0, i)) : null);
      });
  });
}
async function page(url: string) {
  if (!cache.has(url)) cache.set(url, await curl(url));
  return cache.get(url)!;
}
async function prefetch(urls: string[], n = 8) {
  const q = [...new Set(urls)]; await Promise.all(Array.from({ length: n }, async () => { for (let u; (u = q.pop()); ) await page(u); }));
}
const months = (a: string, b: string) => (new Date(b).getTime() - new Date(a).getTime()) / (864e5 * 30.44);

async function main() {
  const dir = "data/raw";
  const all = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).flatMap((f) => {
    try { return (JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as unknown[]).map((r) => ({ r, f })); }
    catch (e) { console.error(`bad JSON in ${f}`); return []; }
  });
  await prefetch(all.flatMap(({ r }) => { const x = r as { source_url?: string; outcome_evidence?: { url: string }[] }; return [x.source_url, ...(x.outcome_evidence ?? []).map((e) => e.url)].filter(Boolean) as string[]; }));
  const ok: unknown[] = [], bad: unknown[] = [];
  const seen = new Set<string>();
  for (const { r, f } of all) {
    const p = rec.safeParse(r);
    if (!p.success) { bad.push({ file: f, reason: "schema: " + p.error.issues[0]?.message, r }); continue; }
    const d = p.data; const why: string[] = [];
    if (months(d.made_at, d.deadline) < 6) why.push("under 6 months out");
    if (d.outcome !== "open" && d.outcome_evidence.length === 0) why.push("resolved without evidence");
    if (d.outcome === "open" && d.deadline < "2026-12-24") why.push("marked open but deadline passed");
    const key = `${d.speaker}|${d.claim.toLowerCase()}`;
    if (seen.has(key)) why.push("duplicate"); seen.add(key);
    const txt = await page(d.source_url);
    const quoteOk = txt !== null && txt.includes(norm(d.quote));
    if (txt === null) why.push("source unreachable at verify time");
    else if (!quoteOk) why.push("quote not found verbatim on source page");
    const evOk = d.outcome === "open" ? true : (await Promise.all(d.outcome_evidence.map(async (e) => (await page(e.url)) !== null))).some(Boolean);
    if (!evOk) why.push("no outcome evidence page reachable");
    (why.length ? bad : ok).push(why.length ? { file: f, reason: why.join("; "), r: d } : { ...d, verified_quote: true });
    console.log(`${why.length ? "✗" : "✓"} ${d.speaker}: ${d.claim.slice(0, 60)} ${why.join("; ")}`);
  }
  fs.writeFileSync("data/predictions.json", JSON.stringify(ok, null, 2));
  fs.writeFileSync("data/rejected.json", JSON.stringify(bad, null, 2));
  console.log(`\nkept ${ok.length}, rejected ${bad.length}`);
}
main();
