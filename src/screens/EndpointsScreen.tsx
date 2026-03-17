import { Panel } from "../components/Panel";
import type { EndpointsProjection } from "../domain/screens/endpoints";
import { ScreenScaffold } from "./ScreenScaffold";

export function EndpointsScreen(props: {
  projection: EndpointsProjection;
  endpointSearchText: string;
  onSelectEndpoint: (id: string) => void;
  onOpenSource: (sourceId: string) => void;
  onOpenFlow: (flowId: string) => void;
  onEndpointSearchTextChange: (value: string) => void;
  onExportCsv: () => void;
  onExportJson: () => void;
}) {
  return (
    <ScreenScaffold
      description="Inspect inbound or exposed data at the endpoint layer, including mapped sensitive sources and linked flows."
      title="Endpoints"
    >
      <div className="grid gap-6">
        <div className="flex flex-wrap gap-3">
          <input
            className="min-w-[240px] flex-1 rounded-full border border-stone-700 bg-stone-950/60 px-4 py-2 text-sm text-stone-100 outline-none"
            onChange={(event) => props.onEndpointSearchTextChange(event.target.value)}
            placeholder="Search endpoints, files, modules, sources"
            type="text"
            value={props.endpointSearchText}
          />
          <button className="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-stone-950" onClick={props.onExportCsv} type="button">
            Export CSV
          </button>
          <button className="rounded-full border border-stone-700 px-4 py-2 text-sm font-semibold text-stone-100" onClick={props.onExportJson} type="button">
            Export JSON
          </button>
        </div>

        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <Panel eyebrow="Endpoint Table" title="Endpoint Inventory">
            <div className="grid gap-3">
              {props.projection.rows.map((row) => (
                <button
                  key={row.id}
                  className={`min-w-0 rounded-2xl border px-4 py-3 text-left transition ${
                    props.projection.selected?.id === row.id
                      ? "border-amber-400 bg-amber-300/10 shadow-lg shadow-amber-950/20"
                      : "border-stone-800 bg-stone-950/60 hover:border-stone-700"
                  }`}
                  onClick={() => props.onSelectEndpoint(row.id)}
                  type="button"
                >
                  <p className="break-words text-sm font-medium text-stone-100">{row.endpoint}</p>
                  <p className="mt-1 break-all text-xs text-stone-400">
                    {row.filePath} • line {row.line ?? "unknown"} • {row.module ?? "unknown"}
                  </p>
                  <p className="mt-2 break-words text-xs text-stone-500">
                    {row.sourceCount} sources • {row.sourceCategories.join(", ") || "unknown categories"}
                  </p>
                </button>
              ))}
            </div>
          </Panel>

          {props.projection.selected ? (
            <div className="grid min-w-0 gap-4">
              <Panel eyebrow="Selected Endpoint" title={props.projection.selected.endpoint}>
                <div className="grid gap-3 text-sm text-stone-200">
                  <p className="break-words">Collection: {props.projection.selected.collectionId}</p>
                  <p className="break-words">Primary source: {props.projection.selected.sourceId}</p>
                  <p className="break-all">Controller file: {props.projection.selected.filePath}</p>
                  <p className="break-words">Module: {props.projection.selected.module ?? "unknown"}</p>
                  <p className="break-words">Line: {props.projection.selected.line ?? "unknown"}</p>
                  <p className="whitespace-pre-wrap break-words">Sample: {props.projection.selected.sample ?? "No sample"}</p>
                  <p className="whitespace-pre-wrap break-words">Excerpt: {props.projection.selected.excerpt ?? "No excerpt"}</p>
                </div>
              </Panel>

              <Panel eyebrow="Mapped Sources" title="Sensitive Sources">
                <div className="grid gap-3">
                  {props.projection.selected.sources.map((source) => (
                    <button key={source.id} className="min-w-0 rounded-2xl border border-stone-800 px-4 py-3 text-left hover:border-stone-700" onClick={() => props.onOpenSource(source.id)} type="button">
                      <p className="break-words text-sm font-medium text-stone-100">{source.name}</p>
                      <p className="mt-1 break-words text-xs text-stone-400">
                        {source.id} • {source.category ?? "unknown"} • {source.sensitivity ?? "unknown"}
                      </p>
                    </button>
                  ))}
                </div>
              </Panel>

              <Panel eyebrow="Linked Flows" title="Related Path Groups">
                <div className="grid gap-3">
                  {props.projection.selected.relatedFlows.length === 0 ? (
                    <p className="text-sm text-stone-400">No related flow paths were derived for this endpoint.</p>
                  ) : (
                    props.projection.selected.relatedFlows.map((flow) => (
                      <button key={flow.id} className="min-w-0 rounded-2xl border border-stone-800 px-4 py-3 text-left hover:border-stone-700" onClick={() => props.onOpenFlow(flow.id)} type="button">
                        <p className="break-words text-sm font-medium text-stone-100">{flow.sinkId}</p>
                        <p className="mt-1 break-words text-xs text-stone-400">{flow.sinkType}</p>
                      </button>
                    ))
                  )}
                </div>
              </Panel>
            </div>
          ) : null}
        </div>
      </div>
    </ScreenScaffold>
  );
}
