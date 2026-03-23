import { Panel } from "../components/Panel";
import type { DataTypesProjection } from "../domain/screens/dataTypes";
import { ScreenScaffold } from "./ScreenScaffold";

export function DataTypesScreen(props: {
  projection: DataTypesProjection;
  searchText: string;
  onDataTypeSearchTextChange: (value: string) => void;
  onSelectSource: (id: string) => void;
  onOpenEndpoint: (id: string) => void;
  onOpenFlow: (id: string) => void;
  onOpenFile: (filePath: string) => void;
  onExportCsv: () => void;
  onExportJson: () => void;
}) {
  const selectedRow =
    props.projection.selected
      ? props.projection.rows.find((row) => row.id === props.projection.selected?.id) ?? null
      : null;

  return (
    <ScreenScaffold
      description="Browse sensitive source types, then inspect concrete occurrences, endpoint exposure, related flows, and touched files."
      title="Data Types"
    >
      <div className="grid gap-6">
        <div className="flex flex-wrap gap-3">
          <input
            className="min-w-[240px] flex-1 rounded-full border border-stone-700 bg-stone-950/60 px-4 py-2 text-sm text-stone-100 outline-none"
            onChange={(event) => props.onDataTypeSearchTextChange(event.target.value)}
            placeholder="Search source ids, names, categories, files"
            type="text"
            value={props.searchText}
          />
          <button className="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-stone-950" onClick={props.onExportCsv} type="button">
            Export CSV
          </button>
          <button className="rounded-full border border-stone-700 px-4 py-2 text-sm font-semibold text-stone-100" onClick={props.onExportJson} type="button">
            Export JSON
          </button>
        </div>

        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <Panel eyebrow="Source List" title="Sensitive Data Types">
            <div className="grid gap-3">
              {props.projection.rows.map((row) => (
                <button
                  key={row.id}
                  className={`min-w-0 rounded-2xl border px-4 py-3 text-left transition ${
                    props.projection.selected?.id === row.id
                      ? "border-amber-400 bg-amber-300/10 shadow-lg shadow-amber-950/20"
                      : "border-stone-800 bg-stone-950/60 hover:border-stone-700"
                  }`}
                  onClick={() => props.onSelectSource(row.id)}
                  type="button"
                >
                  <p className="break-words text-sm font-medium text-stone-100">{row.name}</p>
                  <p className="mt-1 break-words text-xs text-stone-400">
                    {row.id} • {row.category ?? "unknown"} • {row.sensitivity ?? "unknown"}
                  </p>
                  <p className="mt-2 text-xs text-stone-500">
                    {row.sourceOccurrenceCount} occurrences • {row.endpointOccurrenceCount} endpoints • {row.fileCount} files
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    {row.storagePathCount} storage • {row.thirdPartyPathCount} third-party • {row.leakagePathCount} leakage paths
                  </p>
                </button>
              ))}
            </div>
          </Panel>

          {props.projection.selected ? (
            <div className="grid min-w-0 gap-4">
              <Panel eyebrow="Summary" title={props.projection.selected.name}>
                <div className="grid gap-3 text-sm text-stone-200 sm:grid-cols-2">
                  <p className="break-words">Source ID: {props.projection.selected.id}</p>
                  <p className="break-words">Category: {props.projection.selected.category ?? "unknown"}</p>
                  <p className="break-words">Sensitivity: {props.projection.selected.sensitivity ?? "unknown"}</p>
                  <p className="break-words">Linked sinks: {props.projection.selected.linkedSinks.join(", ") || "none"}</p>
                  <p className="break-words">Linked endpoints: {props.projection.selected.linkedEndpoints.join(", ") || "none"}</p>
                  <p className="break-words">Files involved: {props.projection.selected.files.length}</p>
                  <p className="break-words">Storage paths: {selectedRow?.storagePathCount ?? 0}</p>
                  <p className="break-words">Third-party paths: {selectedRow?.thirdPartyPathCount ?? 0}</p>
                  <p className="break-words">Leakage paths: {selectedRow?.leakagePathCount ?? 0}</p>
                </div>
              </Panel>

              <Panel eyebrow="Code Occurrences" title="Processing Hits">
                <div className="grid gap-3">
                  {props.projection.selected.occurrences.map((occurrence) => (
                    <div key={occurrence.id} className="min-w-0 rounded-2xl border border-stone-800 bg-stone-950/40 px-4 py-3">
                      <p className="break-all text-sm font-medium text-stone-100">{occurrence.filePath}</p>
                      <p className="mt-1 text-xs text-stone-400">{formatLocation(occurrence.line, occurrence.column)}</p>
                      <p className="mt-2 break-words text-xs text-stone-500">{occurrence.excerpt ?? "No excerpt"}</p>
                    </div>
                  ))}
                </div>
              </Panel>

              <div className="grid gap-4 lg:grid-cols-2">
                <Panel eyebrow="Endpoints" title="Endpoint Exposure">
                  <div className="grid gap-3">
                    {props.projection.selected.endpoints.map((endpoint) => (
                      <button key={endpoint.id} className="min-w-0 rounded-2xl border border-stone-800 px-4 py-3 text-left hover:border-stone-700" onClick={() => props.onOpenEndpoint(endpoint.id)} type="button">
                        <p className="break-words text-sm font-medium text-stone-100">{endpoint.endpoint ?? "(unknown endpoint)"}</p>
                        <p className="mt-1 break-all text-xs text-stone-400">
                          {endpoint.filePath} • line {endpoint.line ?? "unknown"}
                        </p>
                      </button>
                    ))}
                  </div>
                </Panel>
                <Panel eyebrow="Flows" title="Linked Flow Paths">
                  <div className="grid gap-3">
                    {props.projection.selected.flows.map((flow) => (
                      <button key={flow.id} className="min-w-0 rounded-2xl border border-stone-800 px-4 py-3 text-left hover:border-stone-700" onClick={() => props.onOpenFlow(flow.id)} type="button">
                        <p className="break-words text-sm font-medium text-stone-100">{flow.sinkId}</p>
                        <p className="mt-1 break-words text-xs text-stone-400">
                          {flow.sinkType} • {flow.stepCount} steps • {flow.moduleSummary}
                        </p>
                      </button>
                    ))}
                  </div>
                </Panel>
              </div>

              <Panel eyebrow="Files" title="Touched Files">
                <div className="grid gap-3 md:grid-cols-2">
                  {props.projection.selected.files.map((filePath) => (
                    <button key={filePath} className="min-w-0 rounded-2xl border border-stone-800 px-4 py-3 text-left hover:border-stone-700" onClick={() => props.onOpenFile(filePath)} type="button">
                      <p className="break-all text-sm font-medium text-stone-100">{filePath}</p>
                    </button>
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

function formatLocation(line: number | null, column: number | null) {
  return `line ${line ?? "unknown"} • column ${column ?? "unknown"}`;
}
