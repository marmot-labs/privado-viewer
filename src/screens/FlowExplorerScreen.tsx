import { Panel } from "../components/Panel";
import type { FlowExplorerProjection } from "../domain/screens/flowExplorer";
import { ScreenScaffold } from "./ScreenScaffold";

export function FlowExplorerScreen(props: {
  projection: FlowExplorerProjection;
  endpointSubstring: string;
  onEndpointSubstringChange: (value: string) => void;
  onSelectFlow: (id: string) => void;
  onExportCsv: () => void;
  onExportJson: () => void;
}) {
  return (
    <ScreenScaffold
      description="Inspect filtered source-to-sink paths, then walk the ordered evidence chain step by step."
      title="Flow Explorer"
    >
      <div className="grid gap-6">
        <div className="flex flex-wrap gap-3">
          <button className="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-stone-950" onClick={props.onExportCsv} type="button">
            Export CSV
          </button>
          <button className="rounded-full border border-stone-700 px-4 py-2 text-sm font-semibold text-stone-100" onClick={props.onExportJson} type="button">
            Export JSON
          </button>
        </div>

        <Panel eyebrow="Flow Filters" title="Endpoint Text">
          <input
            className="w-full rounded-2xl border border-stone-700 bg-stone-950/60 px-4 py-3 text-sm text-stone-100 outline-none"
            onChange={(event) => props.onEndpointSubstringChange(event.target.value)}
            placeholder="Filter flow results by endpoint substring"
            type="text"
            value={props.endpointSubstring}
          />
        </Panel>

        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <Panel eyebrow="Flow Results" title="Filtered Paths">
            <div className="grid gap-3">
              {props.projection.rows.map((row) => (
                <button
                  key={row.id}
                  className={`min-w-0 rounded-2xl border px-4 py-3 text-left transition ${
                    props.projection.selected?.id === row.id
                      ? "border-amber-400 bg-amber-300/10 shadow-lg shadow-amber-950/20"
                      : "border-stone-800 bg-stone-950/60 hover:border-stone-700"
                  }`}
                  onClick={() => props.onSelectFlow(row.id)}
                  type="button"
                >
                  <p className="break-words text-sm font-medium text-stone-100">{`${row.sourceName} -> ${row.sinkName}`}</p>
                  <p className="mt-1 break-words text-xs text-stone-400">
                    {row.sinkType} • {row.moduleCoverage} • endpoints: {row.endpointPresence}
                  </p>
                </button>
              ))}
            </div>
          </Panel>

          {props.projection.selected ? (
            <div className="grid min-w-0 gap-4">
              <Panel eyebrow="Selected Path" title={`${props.projection.selected.sourceName} -> ${props.projection.selected.sinkName}`}>
                <div className="grid gap-3 text-sm text-stone-200">
                  <p className="break-words">Sink type: {props.projection.selected.sinkType}</p>
                  <p className="break-words">Endpoints: {props.projection.selected.endpointPresence}</p>
                  <p className="break-words">Modules: {props.projection.selected.moduleCoverage}</p>
                  <p className="break-words">API URLs: {props.projection.selected.apiUrls.join(", ") || "none"}</p>
                  <p className="break-words">DB metadata: {props.projection.selected.dbLabel}</p>
                </div>
              </Panel>

              <Panel eyebrow="Path Timeline" title="Ordered Steps">
                <div className="grid gap-3">
                  {props.projection.selected.steps.map((step, index) => (
                    <div key={step.id} className="min-w-0 rounded-2xl border border-stone-800 bg-stone-950/40 px-4 py-3">
                      <p className="text-sm font-medium text-stone-100">
                        {index + 1}. <span className="break-all">{step.filePath}</span>
                      </p>
                      <p className="mt-1 text-xs text-stone-400">
                        {step.role} • line {step.line ?? "unknown"} • column {step.column ?? "unknown"}
                      </p>
                      <p className="mt-2 break-words text-xs text-stone-500">{step.excerpt ?? step.sample ?? "No evidence text"}</p>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          ) : null}
        </div>
      </div>
    </ScreenScaffold>
  );
}
