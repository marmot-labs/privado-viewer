import { Panel } from "../components/Panel";
import type { FilesProjection } from "../domain/screens/files";
import { ScreenScaffold } from "./ScreenScaffold";

export function FilesScreen(props: {
  projection: FilesProjection;
  fileSearchText: string;
  onSelectFile: (id: string) => void;
  onOpenEndpoint: (id: string) => void;
  onOpenFlow: (id: string) => void;
  onFileSearchTextChange: (value: string) => void;
  onExportCsv: () => void;
  onExportJson: () => void;
}) {
  return (
    <ScreenScaffold
      description="Investigate privacy findings from a file-centric perspective, including occurrences, endpoint mappings, and path steps."
      title="Files"
    >
      <div className="grid gap-6">
        <div className="flex flex-wrap gap-3">
          <input
            className="min-w-[240px] flex-1 rounded-full border border-stone-700 bg-stone-950/60 px-4 py-2 text-sm text-stone-100 outline-none"
            onChange={(event) => props.onFileSearchTextChange(event.target.value)}
            placeholder="Search file paths, modules, source ids, sink ids"
            type="text"
            value={props.fileSearchText}
          />
          <button className="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-stone-950" onClick={props.onExportCsv} type="button">
            Export CSV
          </button>
          <button className="rounded-full border border-stone-700 px-4 py-2 text-sm font-semibold text-stone-100" onClick={props.onExportJson} type="button">
            Export JSON
          </button>
        </div>

        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <Panel eyebrow="File List" title="Most Involved Files">
            <div className="grid gap-3">
              {props.projection.rows.map((row) => (
                <button
                  key={row.id}
                  className={`min-w-0 rounded-2xl border px-4 py-3 text-left transition ${
                    props.projection.selected?.id === row.id
                      ? "border-amber-400 bg-amber-300/10 shadow-lg shadow-amber-950/20"
                      : "border-stone-800 bg-stone-950/60 hover:border-stone-700"
                  }`}
                  onClick={() => props.onSelectFile(row.id)}
                  type="button"
                >
                  <p className="break-all text-sm font-medium text-stone-100">{row.filePath}</p>
                  <p className="mt-1 break-words text-xs text-stone-400">
                    {row.module ?? "unknown"} • {row.sourceOccurrenceCount} source • {row.sinkOccurrenceCount} sink • {row.endpointOccurrenceCount} endpoint • {row.flowStepCount} steps
                  </p>
                </button>
              ))}
            </div>
          </Panel>

          {props.projection.selected ? (
            <div className="grid min-w-0 gap-4">
              <Panel eyebrow="Summary" title={props.projection.selected.filePath}>
                <div className="grid gap-3 text-sm text-stone-200 sm:grid-cols-2">
                  <p className="break-words">Module: {props.projection.selected.module ?? "unknown"}</p>
                  {props.projection.selected.summary.map((item) => (
                    <p key={item.label} className="break-words">
                      {item.label}: {item.value}
                    </p>
                  ))}
                </div>
              </Panel>

              <div className="grid gap-4 lg:grid-cols-2">
                <Panel eyebrow="Source Occurrences" title="Processing Hits">
                  <div className="grid gap-3">
                    {props.projection.selected.sourceOccurrences.map((entry) => (
                      <div key={entry.id} className="min-w-0 rounded-2xl border border-stone-800 bg-stone-950/40 px-4 py-3">
                        <p className="break-words text-sm font-medium text-stone-100">{entry.sourceId}</p>
                        <p className="mt-1 text-xs text-stone-400">line {entry.line ?? "unknown"}</p>
                        <p className="mt-2 break-words text-xs text-stone-500">{entry.excerpt ?? "No excerpt"}</p>
                      </div>
                    ))}
                  </div>
                </Panel>
                <Panel eyebrow="Sink Occurrences" title="Sink Hits">
                  <div className="grid gap-3">
                    {props.projection.selected.sinkOccurrences.map((entry) => (
                      <div key={entry.id} className="min-w-0 rounded-2xl border border-stone-800 bg-stone-950/40 px-4 py-3">
                        <p className="break-words text-sm font-medium text-stone-100">{entry.sinkId}</p>
                        <p className="mt-1 text-xs text-stone-400">line {entry.line ?? "unknown"}</p>
                        <p className="mt-2 break-words text-xs text-stone-500">{entry.excerpt ?? "No excerpt"}</p>
                      </div>
                    ))}
                  </div>
                </Panel>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Panel eyebrow="Endpoint Occurrences" title="Route Hits">
                  <div className="grid gap-3">
                    {props.projection.selected.endpointOccurrences.map((entry) => (
                      <button key={entry.id} className="min-w-0 rounded-2xl border border-stone-800 px-4 py-3 text-left hover:border-stone-700" onClick={() => props.onOpenEndpoint(entry.id)} type="button">
                        <p className="break-words text-sm font-medium text-stone-100">{entry.endpoint ?? "(unknown endpoint)"}</p>
                        <p className="mt-1 text-xs text-stone-400">line {entry.line ?? "unknown"}</p>
                        <p className="mt-2 break-words text-xs text-stone-500">{entry.excerpt ?? "No excerpt"}</p>
                      </button>
                    ))}
                  </div>
                </Panel>
                <Panel eyebrow="Flow Steps" title="Path Evidence">
                  <div className="grid gap-3">
                    {props.projection.selected.flowSteps.map((entry) => (
                      <button
                        key={entry.id}
                        className={`min-w-0 rounded-2xl border px-4 py-3 text-left ${
                          entry.flowPathId ? "border-stone-800 hover:border-stone-700" : "border-stone-800/70"
                        }`}
                        onClick={() => entry.flowPathId && props.onOpenFlow(entry.flowPathId)}
                        type="button"
                      >
                        <p className="break-words text-sm font-medium text-stone-100">{entry.role}</p>
                        <p className="mt-1 text-xs text-stone-400">line {entry.line ?? "unknown"}</p>
                        <p className="mt-2 break-words text-xs text-stone-500">{entry.excerpt ?? "No excerpt"}</p>
                      </button>
                    ))}
                  </div>
                </Panel>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </ScreenScaffold>
  );
}
