export const metadata = { title: "How scoring works · Criticaller" };

export default function About() {
  return (
    <article className="max-w-2xl space-y-4">
      <h1 className="font-heading text-4xl font-extrabold text-purple">How scoring works</h1>
      <p>Only predictions that are falsifiable and at least <b>6 months out</b> are tracked. Each needs a source link and the verbatim quote.</p>
      <h2 className="font-heading text-xl font-extrabold">Weight</h2>
      <p>Weight = conviction × stakes. Conviction: <i>aside</i> 0.5, <i>considered</i> 1, <i>staked</i> 2 (&ldquo;I guarantee it&rdquo;, putting a name on it). Stakes: 1–5, how big a deal the claim is, divided by 3.</p>
      <h2 className="font-heading text-xl font-extrabold">Gravity points</h2>
      <p><b>Hit:</b> +weight × (1 − consensus odds). A long shot that lands pays more. Odds are only knowable at the time, so we record them for open predictions as they are made; older ones use an estimate or default to 50%.</p>
      <p><b>Miss:</b> −weight × stated confidence. Being wrong while sure costs more.</p>
      <h2 className="font-heading text-xl font-extrabold">Grade</h2>
      <p>Weighted hit rate, pulled toward 50% so one lucky call cannot top the board. A, B, C, D, F at 75 / 62 / 50 / 38%. Under 5 resolved shows a dashed, provisional grade.</p>
      <h2 className="font-heading text-xl font-extrabold">Calibration</h2>
      <p>100 × (1 − Brier ÷ 0.25) over predictions with a confidence. 50 is a coin flip.</p>
      <p className="text-sm text-ink/60">Rankings skew toward whoever makes more, bolder or more checkable claims. It is a quick read, not a verdict.</p>
    </article>
  );
}
