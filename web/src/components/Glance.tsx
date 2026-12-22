/** The four lines a busy reader needs from a lead project, in the same order every time. */
export default function Glance({ decision, baseline, result, limit }: Record<"decision" | "baseline" | "result" | "limit", string>) {
  return (
    <dl className="glance">
      <div><dt>Decision</dt><dd>{decision}</dd></div>
      <div><dt>Compared with</dt><dd>{baseline}</dd></div>
      <div><dt>Result</dt><dd>{result}</dd></div>
      <div><dt>Limit</dt><dd>{limit}</dd></div>
    </dl>
  );
}
