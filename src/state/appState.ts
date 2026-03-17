import {
  defaultAppViewState,
  defaultQueryState,
  type AppViewState,
  type SelectedItemType,
  type QueryState,
  type ScreenId,
  type SelectedItemRef
} from "../domain/query/queryState";
import type { AppIndex } from "../domain/privado/types";

export function mergeAppViewState(
  base: AppViewState,
  next: Partial<AppViewState>
): AppViewState {
  return {
    currentScreen: next.currentScreen ?? base.currentScreen,
    query: { ...base.query, ...(next.query ?? {}) },
    selectedItem: next.selectedItem ?? base.selectedItem
  };
}

export function updateQueryState(
  query: QueryState,
  next: Partial<QueryState>
): QueryState {
  return { ...query, ...next };
}

export function resetAppViewState(): AppViewState {
  return defaultAppViewState;
}

export function createViewState(
  currentScreen: ScreenId,
  query: QueryState = defaultQueryState,
  selectedItem: SelectedItemRef | null = null
): AppViewState {
  return { currentScreen, query, selectedItem };
}

export function validateSelectedItem(
  index: AppIndex | null,
  selectedItem: SelectedItemRef | null
): SelectedItemRef | null {
  // AC-001 AC-003: preserve unresolved selections before load, but clear stale ones against the loaded index.
  if (!selectedItem) {
    return null;
  }

  if (!index) {
    return selectedItem;
  }

  return selectionExists(index, selectedItem.type, selectedItem.id) ? selectedItem : null;
}

function selectionExists(index: AppIndex, type: SelectedItemType, id: string) {
  if (type === "source") return Boolean(index.sourceTypesById[id]);
  if (type === "sink") return Boolean(index.sinkTypesById[id]);
  if (type === "endpoint" || type === "endpoint-occurrence") return Boolean(index.endpointOccurrencesById[id]);
  if (type === "source-occurrence") return Boolean(index.sourceOccurrencesById[id]);
  if (type === "sink-occurrence") return Boolean(index.sinkOccurrencesById[id]);
  if (type === "flow-path") return Boolean(index.flowPathsById[id]);
  if (type === "flow-step") return Boolean(index.flowStepsById[id]);
  if (type === "file") return Boolean(index.fileSummariesByPath[id]);
  return false;
}
