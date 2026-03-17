import {
  defaultAppViewState,
  defaultQueryState,
  type AppViewState,
  type QueryState,
  type RecordType,
  type SelectedItemType,
  type ScreenId
} from "./queryState";

export const VIEW_STATE_STORAGE_KEY = "privado-viewer:view-state";

// AC-001: persisted URL and local-storage state must normalize unsupported values safely.
export function serializeViewStateToSearchParams(state: AppViewState) {
  const params = new URLSearchParams();
  params.set("screen", state.currentScreen);
  setArrayParam(params, "sourceIds", state.query.sourceIds);
  setArrayParam(params, "sinkIds", state.query.sinkIds);
  setArrayParam(params, "sinkTypes", state.query.sinkTypes);
  setArrayParam(params, "categories", state.query.categories);
  setArrayParam(params, "sensitivities", state.query.sensitivities);
  setArrayParam(params, "modules", state.query.modules);
  setArrayParam(params, "endpoints", state.query.endpoints);
  setArrayParam(params, "recordTypes", state.query.recordTypes);

  if (state.query.dataTypeSearchText) params.set("dataTypeSearchText", state.query.dataTypeSearchText);
  if (state.query.endpointSearchText) params.set("endpointSearchText", state.query.endpointSearchText);
  if (state.query.fileSearchText) params.set("fileSearchText", state.query.fileSearchText);
  if (state.query.findingsSearchText) params.set("findingsSearchText", state.query.findingsSearchText);
  if (state.query.endpointSubstring) params.set("endpointSubstring", state.query.endpointSubstring);
  if (state.query.filePathSubstring) params.set("filePathSubstring", state.query.filePathSubstring);
  setNullableBooleanParam(params, "hasThirdPartyFlow", state.query.hasThirdPartyFlow);
  setNullableBooleanParam(params, "hasLeakageFlow", state.query.hasLeakageFlow);
  setNullableBooleanParam(params, "hasEndpointExposure", state.query.hasEndpointExposure);

  if (state.selectedItem) {
    params.set("selectedType", state.selectedItem.type);
    params.set("selectedId", state.selectedItem.id);
  }

  return params.toString();
}

export function deserializeViewStateFromSearchParams(search: string): AppViewState {
  const params = new URLSearchParams(search);

  return {
    currentScreen: asScreenId(params.get("screen")) ?? defaultAppViewState.currentScreen,
    query: normalizeQueryState({
      ...defaultQueryState,
      dataTypeSearchText: params.get("dataTypeSearchText") ?? "",
      endpointSearchText: params.get("endpointSearchText") ?? params.get("searchText") ?? "",
      fileSearchText: params.get("fileSearchText") ?? "",
      findingsSearchText: params.get("findingsSearchText") ?? params.get("searchText") ?? "",
      sourceIds: getArrayParam(params, "sourceIds"),
      sinkIds: getArrayParam(params, "sinkIds"),
      sinkTypes: getArrayParam(params, "sinkTypes") as QueryState["sinkTypes"],
      categories: getArrayParam(params, "categories"),
      sensitivities: getArrayParam(params, "sensitivities"),
      modules: getArrayParam(params, "modules"),
      endpoints: getArrayParam(params, "endpoints"),
      endpointSubstring: params.get("endpointSubstring") ?? "",
      filePathSubstring: params.get("filePathSubstring") ?? "",
      recordTypes: getArrayParam(params, "recordTypes") as RecordType[],
      hasThirdPartyFlow: getNullableBooleanParam(params, "hasThirdPartyFlow"),
      hasLeakageFlow: getNullableBooleanParam(params, "hasLeakageFlow"),
      hasEndpointExposure: getNullableBooleanParam(params, "hasEndpointExposure")
    }),
    selectedItem: normalizeSelectedItem({
      type: asSelectedItemType(params.get("selectedType")),
      id: params.get("selectedId")
    })
  };
}

export function saveViewStateToLocalStorage(state: AppViewState, storage = window.localStorage) {
  storage.setItem(VIEW_STATE_STORAGE_KEY, JSON.stringify(state));
}

export function loadViewStateFromLocalStorage(storage = window.localStorage): AppViewState | null {
  const raw = storage.getItem(VIEW_STATE_STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as AppViewState;
    return {
      currentScreen: asScreenId(parsed.currentScreen) ?? defaultAppViewState.currentScreen,
      query: normalizeQueryState({ ...defaultQueryState, ...parsed.query }),
      selectedItem: normalizeSelectedItem(parsed.selectedItem)
    };
  } catch {
    return null;
  }
}

export function normalizeQueryState(query: QueryState): QueryState {
  return {
    ...defaultQueryState,
    ...query,
    sourceIds: uniqueStrings(query.sourceIds),
    sinkIds: uniqueStrings(query.sinkIds),
    sinkTypes: uniqueStrings(query.sinkTypes) as QueryState["sinkTypes"],
    categories: uniqueStrings(query.categories),
    sensitivities: uniqueStrings(query.sensitivities),
    modules: uniqueStrings(query.modules),
    endpoints: uniqueStrings(query.endpoints),
    recordTypes: uniqueSupportedRecordTypes(query.recordTypes)
  };
}

function normalizeSelectedItem(
  selectedItem:
    | {
        type: string | SelectedItemType | null | undefined;
        id: string | null | undefined;
      }
    | null
) {
  if (!selectedItem) {
    return null;
  }

  const type =
    typeof selectedItem.type === "string" ? asSelectedItemType(selectedItem.type) : null;

  return type && typeof selectedItem.id === "string" && selectedItem.id.length > 0
    ? { type, id: selectedItem.id }
    : null;
}

function setArrayParam(params: URLSearchParams, key: string, values: string[]) {
  if (values.length > 0) {
    params.set(key, values.join(","));
  }
}

function getArrayParam(params: URLSearchParams, key: string) {
  const value = params.get(key);
  return value ? value.split(",").filter(Boolean) : [];
}

function setNullableBooleanParam(
  params: URLSearchParams,
  key: string,
  value: boolean | null
) {
  if (value !== null) {
    params.set(key, String(value));
  }
}

function getNullableBooleanParam(params: URLSearchParams, key: string) {
  const value = params.get(key);
  if (value === "true") return true;
  if (value === "false") return false;
  return null;
}

function asScreenId(value: string | null): ScreenId | null {
  return value &&
    ["overview", "data-types", "endpoints", "flow-explorer", "files", "findings"].includes(value)
    ? (value as ScreenId)
    : null;
}

function asSelectedItemType(value: string | null): SelectedItemType | null {
  return value &&
    [
      "source-occurrence",
      "sink-occurrence",
      "endpoint-occurrence",
      "flow-path",
      "flow-step",
      "source",
      "sink",
      "endpoint",
      "file"
    ].includes(value)
    ? (value as SelectedItemType)
    : null;
}

function uniqueStrings(values: string[]) {
  return Array.from(new Set(values.filter((value) => typeof value === "string" && value.length > 0)));
}

function uniqueSupportedRecordTypes(values: RecordType[]) {
  return Array.from(
    new Set(
      values.filter((value) =>
        ["source-occurrence", "sink-occurrence", "endpoint-occurrence", "flow-path", "flow-step"].includes(
          value
        )
      )
    )
  ) as RecordType[];
}
