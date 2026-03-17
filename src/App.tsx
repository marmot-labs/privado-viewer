import { ChangeEvent, useEffect, useState } from "react";
import { AppShell } from "./components/AppShell";
import { FilterBar } from "./components/FilterBar";
import { Panel } from "./components/Panel";
import { downloadTextFile } from "./domain/export/download";
import { buildCsvExport, buildExportFileName, buildJsonExport } from "./domain/export/serializers";
import { normalizePrivadoScan } from "./domain/privado/normalizePrivadoScan";
import { parsePrivadoFile, type ParseResult } from "./domain/privado/parsePrivadoFile";
import type { AppIndex } from "./domain/privado/types";
import {
  deserializeViewStateFromSearchParams,
  loadViewStateFromLocalStorage,
  saveViewStateToLocalStorage,
  serializeViewStateToSearchParams
} from "./domain/query/persistence";
import {
  defaultAppViewState,
  type AppViewState,
  type QueryState,
  type ScreenId,
  type SelectedItemType
} from "./domain/query/queryState";
import { buildDataTypesProjection } from "./domain/screens/dataTypes";
import { buildEndpointsProjection } from "./domain/screens/endpoints";
import { buildFilesProjection } from "./domain/screens/files";
import { buildFindingsProjection } from "./domain/screens/findings";
import { buildFlowExplorerProjection } from "./domain/screens/flowExplorer";
import { buildOverviewProjection } from "./domain/screens/overview";
import { mergeAppViewState, updateQueryState, validateSelectedItem } from "./state/appState";
import { renderScreen } from "./screens/renderScreen";

type LoadMetrics = {
  parseMs: number;
  normalizeMs: number;
};

export function App() {
  // AC-004: release-readiness docs describe the supported local, dev, and static-hosted runtime modes for this app.
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [result, setResult] = useState<ParseResult | null>(null);
  const [normalizedIndex, setNormalizedIndex] = useState<AppIndex | null>(null);
  const [normalizationError, setNormalizationError] = useState<string | null>(null);
  const [loadMetrics, setLoadMetrics] = useState<LoadMetrics | null>(null);
  const [viewState, setViewState] = useState<AppViewState>(() => hydrateInitialViewState());

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const nextSearch = serializeViewStateToSearchParams(viewState);
    window.history.replaceState(null, "", `${window.location.pathname}?${nextSearch}`);
    saveViewStateToLocalStorage(viewState);
  }, [viewState]);

  useEffect(() => {
    setViewState((current) => {
      const nextSelectedItem = validateSelectedItem(normalizedIndex, current.selectedItem);
      return nextSelectedItem === current.selectedItem
        ? current
        : {
            ...current,
            selectedItem: nextSelectedItem
          };
    });
  }, [normalizedIndex]);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setFileName(file.name);
    setFileSize(file.size);
    // AC-002: capture parse and normalize timings for the current successful scan load.
    const fileText = await file.text();
    const parseStart = performance.now();
    const nextResult = parsePrivadoFile(fileText);
    const parseMs = performance.now() - parseStart;
    setResult(nextResult);
    setLoadMetrics(null);

    if (!nextResult.ok) {
      setNormalizedIndex(null);
      setNormalizationError(null);
      return;
    }

    try {
      const normalizeStart = performance.now();
      const nextIndex = normalizePrivadoScan(nextResult.data);
      const normalizeMs = performance.now() - normalizeStart;
      setNormalizedIndex(nextIndex);
      setLoadMetrics({
        parseMs: Number(parseMs.toFixed(1)),
        normalizeMs: Number(normalizeMs.toFixed(1))
      });
      setNormalizationError(null);
    } catch {
      setNormalizedIndex(null);
      setLoadMetrics(null);
      setNormalizationError("The scan loaded, but shared state cannot run because normalization failed.");
    }
  }

  const effectiveQuery = viewState.query;
  const hasLoadedScan = Boolean(result?.ok && normalizedIndex && !normalizationError);

  const selectedSourceId =
    viewState.selectedItem?.type === "source" ? viewState.selectedItem.id : null;
  const selectedEndpointId =
    viewState.selectedItem?.type === "endpoint" ? viewState.selectedItem.id : null;
  const selectedFlowPathId =
    viewState.selectedItem?.type === "flow-path" ? viewState.selectedItem.id : null;
  const selectedFilePath = viewState.selectedItem?.type === "file" ? viewState.selectedItem.id : null;

  const overviewProjection =
    normalizedIndex && result?.ok ? buildOverviewProjection(normalizedIndex, result.data, effectiveQuery) : null;
  const dataTypesProjection = normalizedIndex
    ? buildDataTypesProjection(normalizedIndex, effectiveQuery, selectedSourceId)
    : null;
  const endpointsProjection = normalizedIndex
    ? buildEndpointsProjection(normalizedIndex, effectiveQuery, selectedEndpointId)
    : null;
  const flowExplorerProjection = normalizedIndex
    ? buildFlowExplorerProjection(normalizedIndex, effectiveQuery, selectedFlowPathId)
    : null;
  const filesProjection = normalizedIndex
    ? buildFilesProjection(normalizedIndex, effectiveQuery, selectedFilePath)
    : null;
  const findingsProjection = normalizedIndex
    ? buildFindingsProjection(normalizedIndex, effectiveQuery, viewState.selectedItem)
    : null;
  const availableSources = normalizedIndex ? Object.keys(normalizedIndex.sourceTypesById) : [];
  const availableModules = normalizedIndex
    ? Array.from(
        new Set(
          Object.values(normalizedIndex.fileSummariesByPath)
            .map((summary) => summary.module)
            .filter((module): module is string => typeof module === "string" && module.length > 0)
        )
      )
    : [];

  function updateScreen(screen: ScreenId, queryPatch?: Partial<QueryState>) {
    setViewState((current) =>
      mergeAppViewState(current, {
        currentScreen: screen,
        query: queryPatch ? updateQueryState(current.query, queryPatch) : current.query
      })
    );
  }

  function selectItem(type: SelectedItemType, id: string) {
    setViewState((current) => ({ ...current, selectedItem: { type, id } }));
  }

  function navigateToSelection(screen: ScreenId, type: SelectedItemType, id: string) {
    setViewState((current) => ({
      ...current,
      currentScreen: screen,
      selectedItem: { type, id }
    }));
  }

  function navigateWithQuery(screen: ScreenId, queryPatch: Partial<QueryState>) {
    setViewState((current) => ({
      ...current,
      currentScreen: screen,
      query: updateQueryState(current.query, queryPatch),
      selectedItem: null
    }));
  }

  function handleExport(format: "csv" | "json") {
    if (!normalizedIndex) {
      return;
    }

    const mimeType = format === "csv" ? "text/csv;charset=utf-8" : "application/json;charset=utf-8";
    let content: string | null = null;

    if (viewState.currentScreen === "overview" && overviewProjection) {
      content =
        format === "csv"
          ? buildCsvExport({ screen: "overview", projection: overviewProjection })
          : buildJsonExport({ screen: "overview", projection: overviewProjection });
    }

    if (viewState.currentScreen === "data-types" && dataTypesProjection) {
      content =
        format === "csv"
          ? buildCsvExport({ screen: "data-types", projection: dataTypesProjection })
          : buildJsonExport({ screen: "data-types", projection: dataTypesProjection });
    }

    if (viewState.currentScreen === "endpoints" && endpointsProjection) {
      content =
        format === "csv"
          ? buildCsvExport({ screen: "endpoints", projection: endpointsProjection })
          : buildJsonExport({ screen: "endpoints", projection: endpointsProjection });
    }

    if (viewState.currentScreen === "flow-explorer" && flowExplorerProjection) {
      content =
        format === "csv"
          ? buildCsvExport({ screen: "flow-explorer", projection: flowExplorerProjection })
          : buildJsonExport({ screen: "flow-explorer", projection: flowExplorerProjection });
    }

    if (viewState.currentScreen === "files" && filesProjection) {
      content =
        format === "csv"
          ? buildCsvExport({ screen: "files", projection: filesProjection })
          : buildJsonExport({ screen: "files", projection: filesProjection });
    }

    if (viewState.currentScreen === "findings" && findingsProjection) {
      content =
        format === "csv"
          ? buildCsvExport({ screen: "findings", projection: findingsProjection })
          : buildJsonExport({ screen: "findings", projection: findingsProjection });
    }

    if (!content) {
      return;
    }

    downloadTextFile(buildExportFileName(viewState.currentScreen, format), mimeType, content);
  }

  return (
    <AppShell
        controlsRegion={
          <div className="grid gap-4">
            <FilterBar
              moduleOptions={availableModules}
              onModuleChange={(value) =>
                setViewState((current) => ({
                  ...current,
                  query: updateQueryState(current.query, { modules: value ? [value] : [] }),
                  selectedItem: null
                }))
              }
              onSourceChange={(value) =>
                setViewState((current) => ({
                  ...current,
                  query: updateQueryState(current.query, { sourceIds: value ? [value] : [] }),
                  selectedItem: value ? { type: "source", id: value } : null
                }))
              }
              selectedModule={viewState.query.modules[0] ?? ""}
              selectedSourceId={viewState.query.sourceIds[0] ?? ""}
              sourceOptions={availableSources}
            />
            {hasLoadedScan ? (
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-stone-800 bg-stone-950/40 px-4 py-3 transition hover:border-stone-700">
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">
                    Loaded Scan
                  </span>
                  <span className="block truncate text-sm text-stone-200">
                    {fileName ?? "privado.json"}
                  </span>
                </span>
                <input
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleFileChange}
                  type="file"
                />
                <span className="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-stone-950">
                  Load Another File
                </span>
              </label>
            ) : null}
          </div>
        }
        currentScreen={viewState.currentScreen}
        loaderRegion={!hasLoadedScan ? (
          <Panel eyebrow="Loader" title="Scan Input">
            <div className="grid gap-4">
              <p className="text-sm leading-7 text-stone-300">
                Load a local `privado.json` file. The shell, navigation, local view filters,
                and detail views all stay client-side and `file://` compatible.
              </p>
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-amber-400/50 bg-amber-300/5 px-4 py-4 transition hover:border-amber-300 hover:bg-amber-300/10">
                <span>
                  <span className="block text-sm font-medium text-amber-100">
                    Choose `privado.json`
                  </span>
                  <span className="block text-xs text-stone-400">
                    Shared state persists through the URL and local storage after load.
                  </span>
                </span>
                <input
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleFileChange}
                  type="file"
                />
                <span className="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-stone-950">
                  Browse
                </span>
              </label>
              <LoadStatus
                fileName={fileName}
                fileSize={fileSize}
                loadMetrics={loadMetrics}
                normalizationError={normalizationError}
                result={result}
              />
            </div>
          </Panel>
        ) : null}
        mainRegion={renderScreen({
          currentScreen: viewState.currentScreen,
          dataTypeSearchText: viewState.query.dataTypeSearchText,
          dataTypesProjection,
          endpointSearchText: viewState.query.endpointSearchText,
          endpointSubstring: viewState.query.endpointSubstring,
          endpointsProjection,
          fileSearchText: viewState.query.fileSearchText,
          filesProjection,
          findingsSearchText: viewState.query.findingsSearchText,
          findingsProjection,
          flowExplorerProjection,
          onDataTypeSearchTextChange: (value) =>
            setViewState((current) => ({
              ...current,
              query: updateQueryState(current.query, { dataTypeSearchText: value }),
              selectedItem: null
            })),
          onEndpointSearchTextChange: (value) =>
            setViewState((current) => ({
              ...current,
              query: updateQueryState(current.query, { endpointSearchText: value }),
              selectedItem: null
            })),
          onEndpointSubstringChange: (value) =>
            setViewState((current) => ({
              ...current,
              query: updateQueryState(current.query, { endpointSubstring: value })
            })),
          onExportCsv: () => handleExport("csv"),
          onExportJson: () => handleExport("json"),
          onFileSearchTextChange: (value) =>
            setViewState((current) => ({
              ...current,
              query: updateQueryState(current.query, { fileSearchText: value }),
              selectedItem: null
            })),
          onFindingsSearchTextChange: (value) =>
            setViewState((current) => ({
              ...current,
              query: updateQueryState(current.query, { findingsSearchText: value }),
              selectedItem: null
            })),
          onMetric: (screen, patch) => updateScreen(screen, patch),
          onOpenEndpointOccurrence: (id) => navigateToSelection("endpoints", "endpoint", id),
          onOpenSink: (id) => navigateWithQuery("findings", { sinkIds: [id] }),
          onRecordTypeChange: (value) =>
            setViewState((current) => ({
              ...current,
              query: updateQueryState(current.query, {
                recordTypes: value ? [value as QueryState["recordTypes"][number]] : []
              }),
              selectedItem: null
            })),
          onSelectEndpoint: (id) => navigateToSelection("endpoints", "endpoint", id),
          onSelectFile: (id) => navigateToSelection("files", "file", id),
          onSelectFlow: (id) => navigateToSelection("flow-explorer", "flow-path", id),
          onSelectSearch: (item) => selectItem(item.recordType, item.id),
          onSelectSource: (id) => navigateToSelection("data-types", "source", id),
          onShortcut: (screen, patch) => updateScreen(screen, patch),
          overviewProjection,
          selectedRecordType: viewState.query.recordTypes[0] ?? ""
        })}
        onScreenChange={(screen) =>
          setViewState((current) => mergeAppViewState(current, { currentScreen: screen }))
        }
        sideRegion={
          <div className="grid gap-6">
            <Panel eyebrow="Shared State" title="Shell Status">
              <div className="grid gap-3 text-sm text-stone-200">
                <p>Current screen: {viewState.currentScreen}</p>
                <p>Selected source filter: {viewState.query.sourceIds[0] ?? "all sources"}</p>
                <p>Selected module filter: {viewState.query.modules[0] ?? "all modules"}</p>
                <p>Data Types search: {viewState.query.dataTypeSearchText || "none"}</p>
                <p>Endpoints search: {viewState.query.endpointSearchText || "none"}</p>
                <p>Files search: {viewState.query.fileSearchText || "none"}</p>
                <p>Findings search: {viewState.query.findingsSearchText || "none"}</p>
                <p>Selected record type: {viewState.query.recordTypes[0] ?? "all types"}</p>
                <p>Endpoint text filter: {viewState.query.endpointSubstring || "none"}</p>
                <p>Selected item: {viewState.selectedItem ? `${viewState.selectedItem.type}:${viewState.selectedItem.id}` : "none"}</p>
                <p>
                  Load timing: {loadMetrics ? `${loadMetrics.parseMs} ms parse • ${loadMetrics.normalizeMs} ms normalize` : "no successful scan yet"}
                </p>
              </div>
            </Panel>
            <Panel eyebrow="Exports" title="Current Screen Downloads">
              <p className="text-sm leading-7 text-stone-300">
                CSV and JSON exports are generated client-side from the current screen projection,
                preserving active filters without any backend dependency.
              </p>
            </Panel>
          </div>
        }
        summaryRegion={
          <Panel eyebrow="Summary" title="Investigative Summary">
            <p className="text-sm leading-7 text-stone-300">
              The viewer supports Overview, Data Types, Endpoints, Flow Explorer, Files, and
              Findings on top of the shared normalized scan index, with text filtering scoped to
              each investigative view.
            </p>
          </Panel>
        }
      />
  );
}

function hydrateInitialViewState() {
  if (typeof window === "undefined") {
    return defaultAppViewState;
  }

  const fromUrl = deserializeViewStateFromSearchParams(window.location.search);
  const fromStorage = loadViewStateFromLocalStorage();

  return fromStorage ? mergeAppViewState(fromStorage, fromUrl) : fromUrl;
}

function LoadStatus(props: {
  fileName: string | null;
  fileSize: number | null;
  result: ParseResult | null;
  normalizationError: string | null;
  loadMetrics: LoadMetrics | null;
}) {
  // AC-002 AC-003: production-facing load and degraded-state copy lives in the shared loader status panel.
  if (!props.fileName || props.fileSize === null) {
    return <StatusPanel tone="neutral" title="Waiting for scan file" body="Choose a local `privado.json` file to begin analysis." />;
  }

  if (!props.result) {
    return null;
  }

  if (!props.result.ok) {
    return (
      <StatusPanel
        tone="error"
        title={`Load failed for ${props.fileName}`}
        body={props.result.error.message}
        footer={`Selected size: ${formatBytes(props.fileSize)}`}
      />
    );
  }

  if (props.normalizationError) {
    return (
      <StatusPanel
        tone="error"
        title={`Normalization failed for ${props.fileName}`}
        body={props.normalizationError}
        footer={`Selected size: ${formatBytes(props.fileSize)}`}
      />
    );
  }

  const warningBody =
    props.result.warnings.length > 0
      ? props.result.warnings.map((warning) => warning.message).join(" ")
      : "No structural warnings were found in this scan.";

  return (
    <StatusPanel
      tone={props.result.warnings.length > 0 ? "warning" : "success"}
      title={`Loaded ${props.fileName}`}
      body={warningBody}
      footer={`${formatBytes(props.fileSize)} • ${props.result.data.repoName} • ${props.result.data.language}${props.loadMetrics ? ` • ${props.loadMetrics.parseMs} ms parse • ${props.loadMetrics.normalizeMs} ms normalize` : ""}`}
    />
  );
}

function StatusPanel(props: {
  tone: "neutral" | "success" | "warning" | "error";
  title: string;
  body: string;
  footer?: string;
}) {
  const toneClasses = {
    neutral: "border-stone-700 bg-stone-950/60 text-stone-200",
    success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-100",
    warning: "border-amber-500/40 bg-amber-500/10 text-amber-100",
    error: "border-rose-500/40 bg-rose-500/10 text-rose-100"
  };

  return (
    <article className={`rounded-3xl border p-5 ${toneClasses[props.tone]}`}>
      <h3 className="text-sm font-semibold uppercase tracking-[0.2em]">{props.title}</h3>
      <p className="mt-3 text-sm leading-7">{props.body}</p>
      {props.footer ? <p className="mt-3 text-xs text-stone-300">{props.footer}</p> : null}
    </article>
  );
}

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
