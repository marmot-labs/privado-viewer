export function MetricCard(props: { label: string; value: string }) {
  return (
    <article className="rounded-3xl border border-stone-800 bg-stone-950/60 p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-stone-500">{props.label}</p>
      <p className="mt-2 text-xl font-semibold text-stone-50">{props.value}</p>
    </article>
  );
}
