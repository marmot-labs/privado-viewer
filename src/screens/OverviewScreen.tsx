import { MetricCard } from "../components/MetricCard";
import { Panel } from "../components/Panel";
import type { QueryState } from "../domain/query/queryState";
import type { OverviewProjection } from "../domain/screens/overview";
import { ScreenScaffold } from "./ScreenScaffold";

export function OverviewScreen(props: {
  projection: OverviewProjection;
  onOpenSource: (sourceId: string) => void;
  onOpenSink: (sinkId: string) => void;
  onOpenFile: (filePath: string) => void;
  onShortcut: (screen: OverviewProjection["shortcuts"][number]["screen"], patch: Partial<QueryState>) => void;
  onMetric: (screen: OverviewProjection["metrics"][number]["screen"], patch?: Partial<QueryState>) => void;
  onExportCsv: () => void;
  onExportJson: () => void;
}) {
  return (
    <ScreenScaffold
      description="Immediate scan orientation with high-signal metrics, likely next actions, and top investigative entry points."
      title="Overview"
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

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {props.projection.metrics.map((metric) => (
            <button key={metric.label} onClick={() => props.onMetric(metric.screen, metric.patch)} type="button">
              <MetricCard label={metric.label} value={metric.value} />
            </button>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <Panel eyebrow="Metadata" title="Scan Details">
            <div className="grid gap-3 text-sm text-stone-200 sm:grid-cols-2">
              {props.projection.metadata.map((item) => (
                <div key={item.label}>
                  <p className="text-xs uppercase tracking-[0.2em] text-stone-500">{item.label}</p>
                  <p className="mt-1 break-all">{item.value}</p>
                </div>
              ))}
            </div>
          </Panel>
          <Panel eyebrow="Shortcuts" title="Questions I Can Answer">
            <div className="grid gap-3">
              {props.projection.shortcuts.map((shortcut) => (
                <button
                  key={shortcut.label}
                  className="rounded-2xl border border-stone-800 bg-stone-950/60 px-4 py-3 text-left text-sm text-stone-100 hover:border-stone-700"
                  onClick={() => props.onShortcut(shortcut.screen, shortcut.patch)}
                  type="button"
                >
                  {shortcut.label}
                </button>
              ))}
            </div>
          </Panel>
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <Panel eyebrow="Top Sources" title="Sensitive Data Types">
            <div className="grid gap-3">
              {props.projection.topSources.map((source) => (
                <button key={source.id} className="rounded-2xl border border-stone-800 px-4 py-3 text-left hover:border-stone-700" onClick={() => props.onOpenSource(source.id)} type="button">
                  <p className="text-sm font-medium text-stone-100">{source.name}</p>
                  <p className="mt-1 text-xs text-stone-400">
                    {source.category ?? "unknown"} • {source.sensitivity ?? "unknown"} • {source.count} hits
                  </p>
                </button>
              ))}
            </div>
          </Panel>
          <Panel eyebrow="Top Sinks" title="Most Active Destinations">
            <div className="grid gap-3">
              {props.projection.topSinks.map((sink) => (
                <button key={sink.id} className="rounded-2xl border border-stone-800 px-4 py-3 text-left hover:border-stone-700" onClick={() => props.onOpenSink(sink.id)} type="button">
                  <p className="text-sm font-medium text-stone-100">{sink.name}</p>
                  <p className="mt-1 text-xs text-stone-400">
                    {sink.sinkType} • {sink.pathCount} paths
                  </p>
                </button>
              ))}
            </div>
          </Panel>
          <Panel eyebrow="Top Files" title="Most Involved Files">
            <div className="grid gap-3">
              {props.projection.topFiles.map((file) => (
                <button key={file.filePath} className="rounded-2xl border border-stone-800 px-4 py-3 text-left hover:border-stone-700" onClick={() => props.onOpenFile(file.filePath)} type="button">
                  <p className="text-sm font-medium text-stone-100">{file.filePath}</p>
                  <p className="mt-1 text-xs text-stone-400">
                    {file.module ?? "unknown"} • {file.evidenceCount} evidence items
                  </p>
                </button>
              ))}
            </div>
          </Panel>
        </div>

        <Panel eyebrow="Module Distribution" title="Evidence by Module">
          <div className="grid gap-3 md:grid-cols-2">
            {props.projection.moduleDistribution.map((item) => (
              <div key={item.module} className="rounded-2xl border border-stone-800 bg-stone-950/60 px-4 py-3">
                <p className="text-sm font-medium text-stone-100">{item.module}</p>
                <p className="mt-1 text-xs text-stone-400">{item.evidenceCount} evidence items</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </ScreenScaffold>
  );
}
