import type { QueryState, ScreenId } from "../domain/query/queryState";
import type { DataTypesProjection } from "../domain/screens/dataTypes";
import type { EndpointsProjection } from "../domain/screens/endpoints";
import type { FilesProjection } from "../domain/screens/files";
import type { FindingRow, FindingsProjection } from "../domain/screens/findings";
import type { FlowExplorerProjection } from "../domain/screens/flowExplorer";
import type { OverviewProjection } from "../domain/screens/overview";
import { DataTypesScreen } from "./DataTypesScreen";
import { EndpointsScreen } from "./EndpointsScreen";
import { FilesScreen } from "./FilesScreen";
import { FindingsScreen } from "./FindingsScreen";
import { FlowExplorerScreen } from "./FlowExplorerScreen";
import { OverviewScreen } from "./OverviewScreen";

export function renderScreen(input: {
  currentScreen: ScreenId;
  overviewProjection: OverviewProjection | null;
  dataTypesProjection: DataTypesProjection | null;
  endpointsProjection: EndpointsProjection | null;
  flowExplorerProjection: FlowExplorerProjection | null;
  filesProjection: FilesProjection | null;
  findingsProjection: FindingsProjection | null;
  dataTypeSearchText: string;
  endpointSearchText: string;
  endpointSubstring: string;
  fileSearchText: string;
  findingsSearchText: string;
  selectedRecordType: string;
  onMetric: (screen: ScreenId, patch?: Partial<QueryState>) => void;
  onShortcut: (screen: ScreenId, patch: Partial<QueryState>) => void;
  onSelectSource: (id: string) => void;
  onSelectEndpoint: (id: string) => void;
  onSelectFlow: (id: string) => void;
  onSelectFile: (id: string) => void;
  onSelectSearch: (item: FindingRow) => void;
  onOpenEndpointOccurrence: (id: string) => void;
  onDataTypeSearchTextChange: (value: string) => void;
  onEndpointSearchTextChange: (value: string) => void;
  onEndpointSubstringChange: (value: string) => void;
  onFileSearchTextChange: (value: string) => void;
  onFindingsSearchTextChange: (value: string) => void;
  onRecordTypeChange: (value: string) => void;
  onExportCsv: () => void;
  onExportJson: () => void;
  onOpenSink: (id: string) => void;
}) {
  switch (input.currentScreen) {
    case "overview":
      return input.overviewProjection ? (
        <OverviewScreen
          onExportCsv={input.onExportCsv}
          onExportJson={input.onExportJson}
          onMetric={input.onMetric}
          onOpenFile={input.onSelectFile}
          onOpenSink={input.onOpenSink}
          onOpenSource={input.onSelectSource}
          onShortcut={input.onShortcut}
          projection={input.overviewProjection}
        />
      ) : null;
    case "data-types":
      return input.dataTypesProjection ? (
        <DataTypesScreen
          onDataTypeSearchTextChange={input.onDataTypeSearchTextChange}
          onExportCsv={input.onExportCsv}
          onExportJson={input.onExportJson}
          onOpenEndpoint={input.onOpenEndpointOccurrence}
          onOpenFile={input.onSelectFile}
          onOpenFlow={input.onSelectFlow}
          onSelectSource={input.onSelectSource}
          projection={input.dataTypesProjection}
          searchText={input.dataTypeSearchText}
        />
      ) : null;
    case "endpoints":
      return input.endpointsProjection ? (
        <EndpointsScreen
          endpointSearchText={input.endpointSearchText}
          onExportCsv={input.onExportCsv}
          onExportJson={input.onExportJson}
          onOpenFlow={input.onSelectFlow}
          onOpenSource={input.onSelectSource}
          onEndpointSearchTextChange={input.onEndpointSearchTextChange}
          onSelectEndpoint={input.onSelectEndpoint}
          projection={input.endpointsProjection}
        />
      ) : null;
    case "flow-explorer":
      return input.flowExplorerProjection ? (
        <FlowExplorerScreen
          endpointSubstring={input.endpointSubstring}
          onEndpointSubstringChange={input.onEndpointSubstringChange}
          onExportCsv={input.onExportCsv}
          onExportJson={input.onExportJson}
          onSelectFlow={input.onSelectFlow}
          projection={input.flowExplorerProjection}
        />
      ) : null;
    case "files":
      return input.filesProjection ? (
        <FilesScreen
          fileSearchText={input.fileSearchText}
          onExportCsv={input.onExportCsv}
          onExportJson={input.onExportJson}
          onOpenEndpoint={input.onOpenEndpointOccurrence}
          onOpenFlow={input.onSelectFlow}
          onFileSearchTextChange={input.onFileSearchTextChange}
          onSelectFile={input.onSelectFile}
          projection={input.filesProjection}
        />
      ) : null;
    case "findings":
      return input.findingsProjection ? (
        <FindingsScreen
          findingsSearchText={input.findingsSearchText}
          onExportCsv={input.onExportCsv}
          onExportJson={input.onExportJson}
          onFindingsSearchTextChange={input.onFindingsSearchTextChange}
          onRecordTypeChange={input.onRecordTypeChange}
          onSelect={input.onSelectSearch}
          projection={input.findingsProjection}
          selectedRecordType={input.selectedRecordType}
        />
      ) : null;
    default:
      return null;
  }
}
