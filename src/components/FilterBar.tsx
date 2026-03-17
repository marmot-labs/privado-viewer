export function FilterBar(props: {
  sourceOptions: string[];
  moduleOptions: string[];
  selectedSourceId: string;
  selectedModule: string;
  onSourceChange: (value: string) => void;
  onModuleChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="grid gap-2">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">
          Source Filter
        </span>
        <select
          className="w-full rounded-2xl border border-stone-700 bg-stone-950 px-4 py-3 text-sm text-stone-100"
          onChange={(event) => props.onSourceChange(event.target.value)}
          value={props.selectedSourceId}
        >
          <option value="">all sources</option>
          {props.sourceOptions.map((sourceId) => (
            <option key={sourceId} value={sourceId}>
              {sourceId}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-2">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">
          Module Filter
        </span>
        <select
          className="w-full rounded-2xl border border-stone-700 bg-stone-950 px-4 py-3 text-sm text-stone-100"
          onChange={(event) => props.onModuleChange(event.target.value)}
          value={props.selectedModule}
        >
          <option value="">all modules</option>
          {props.moduleOptions.map((module) => (
            <option key={module} value={module}>
              {module}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
