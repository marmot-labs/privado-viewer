import { EmptyState } from "../components/EmptyState";
import { Panel } from "../components/Panel";
import type { RecordType } from "../domain/query/queryState";
import type { FindingsProjection } from "../domain/screens/findings";
import { ScreenScaffold } from "./ScreenScaffold";

export function FindingsScreen(props: {
  projection: FindingsProjection;
  findingsSearchText: string;
  selectedRecordType: string;
  onFindingsSearchTextChange: (value: string) => void;
  onRecordTypeChange: (value: string) => void;
  onSelect: (item: FindingsProjection["rows"][number]) => void;
  onExportCsv: () => void;
  onExportJson: () => void;
}) {
  return (
    <ScreenScaffold
      description="Unified evidence browser across occurrences, endpoint mappings, flow paths, and individual path steps."
      title="Findings"
    >
      <div className="grid gap-6">
        <div className="flex flex-wrap gap-3">
          <input
            className="min-w-[240px] flex-1 rounded-full border border-stone-700 bg-stone-950/60 px-4 py-2 text-sm text-stone-100 outline-none"
            onChange={(event) => props.onFindingsSearchTextChange(event.target.value)}
            placeholder="Search evidence text, ids, endpoints, files"
            type="text"
            value={props.findingsSearchText}
          />
          <select
            className="rounded-full border border-stone-700 bg-stone-950/60 px-4 py-2 text-sm text-stone-100 outline-none"
            onChange={(event) => props.onRecordTypeChange(event.target.value)}
            value={props.selectedRecordType}
          >
            {RECORD_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button className="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-stone-950" onClick={props.onExportCsv} type="button">
            Export CSV
          </button>
          <button className="rounded-full border border-stone-700 px-4 py-2 text-sm font-semibold text-stone-100" onClick={props.onExportJson} type="button">
            Export JSON
          </button>
        </div>

        {props.projection.emptyState ? (
          <EmptyState body={props.projection.emptyState.body} title={props.projection.emptyState.title} />
        ) : null}

        {props.projection.rows.length > 0 ? (
          <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <Panel eyebrow="Unified Evidence" title="Findings Rows">
              <div className="grid gap-3">
                {props.projection.rows.map((item) => (
                  <button
                    key={`${item.recordType}:${item.id}`}
                    className={`min-w-0 rounded-2xl border px-4 py-3 text-left transition ${
                      props.projection.selected?.id === item.id && props.projection.selected.recordType === item.recordType
                        ? "border-amber-400 bg-amber-300/10 shadow-lg shadow-amber-950/20"
                        : "border-stone-800 bg-stone-950/60 hover:border-stone-700"
                    }`}
                    onClick={() => props.onSelect(item)}
                    type="button"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="break-words text-sm font-medium text-stone-100">{item.label}</p>
                      <span className="rounded-full bg-stone-800 px-2 py-1 text-[11px] uppercase tracking-[0.18em] text-stone-300">
                        {item.recordType}
                      </span>
                      {item.matchedField ? (
                        <span className="rounded-full bg-amber-300/15 px-2 py-1 text-[11px] uppercase tracking-[0.18em] text-amber-100">
                          matched {item.matchedField}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 break-all text-xs text-stone-400">
                      {[
                        item.sourceId ? `source ${item.sourceId}` : null,
                        item.sinkId ? `sink ${item.sinkId}` : null,
                        item.endpoint ? `endpoint ${item.endpoint}` : null,
                        item.filePath,
                        item.line !== null ? `line ${item.line}` : null,
                        item.module ?? null
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                    <p className="mt-2 break-words text-xs text-stone-500">{item.sample ?? item.excerpt ?? "No evidence text"}</p>
                  </button>
                ))}
              </div>
            </Panel>

            {props.projection.selected ? (
              <Panel eyebrow="Selected Finding" title={props.projection.selected.label}>
                <div className="grid gap-3 text-sm text-stone-200">
                  <p className="break-words">Record type: {props.projection.selected.recordType}</p>
                  <p className="break-words">Source: {props.projection.selected.sourceId ?? "none"}</p>
                  <p className="break-words">Sink: {props.projection.selected.sinkId ?? "none"}</p>
                  <p className="break-words">Endpoint: {props.projection.selected.endpoint ?? "none"}</p>
                  <p className="break-all">File: {props.projection.selected.filePath}</p>
                  <p className="break-words">Line: {props.projection.selected.line ?? "unknown"}</p>
                  <p className="break-words">Module: {props.projection.selected.module ?? "unknown"}</p>
                  <p className="break-words">Matched field: {props.projection.selected.matchedField ?? "none"}</p>
                  <p className="whitespace-pre-wrap break-words">Sample: {props.projection.selected.sample ?? "No sample"}</p>
                  <p className="whitespace-pre-wrap break-words">Excerpt: {props.projection.selected.excerpt ?? "No excerpt"}</p>
                </div>
              </Panel>
            ) : null}
          </div>
        ) : null}
      </div>
    </ScreenScaffold>
  );
}

const RECORD_TYPE_OPTIONS: Array<{ value: "" | RecordType; label: string }> = [
  { value: "", label: "All record types" },
  { value: "source-occurrence", label: "Source occurrences" },
  { value: "sink-occurrence", label: "Sink occurrences" },
  { value: "endpoint-occurrence", label: "Endpoint occurrences" },
  { value: "flow-path", label: "Flow paths" },
  { value: "flow-step", label: "Flow steps" }
];
