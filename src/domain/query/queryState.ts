import type { SinkTypeKind } from "../privado/types";

export type ScreenId =
  | "overview"
  | "data-types"
  | "endpoints"
  | "flow-explorer"
  | "files"
  | "findings";

export type RecordType =
  | "source-occurrence"
  | "sink-occurrence"
  | "endpoint-occurrence"
  | "flow-path"
  | "flow-step";

export type SelectedItemType =
  | RecordType
  | "source"
  | "sink"
  | "endpoint"
  | "file";

export type SelectedItemRef = {
  type: SelectedItemType;
  id: string;
};

export type QueryState = {
  dataTypeSearchText: string;
  endpointSearchText: string;
  fileSearchText: string;
  findingsSearchText: string;
  sourceIds: string[];
  sinkIds: string[];
  sinkTypes: SinkTypeKind[];
  categories: string[];
  sensitivities: string[];
  modules: string[];
  endpoints: string[];
  endpointSubstring: string;
  filePathSubstring: string;
  recordTypes: RecordType[];
  hasThirdPartyFlow: boolean | null;
  hasLeakageFlow: boolean | null;
  hasEndpointExposure: boolean | null;
};

export type AppViewState = {
  currentScreen: ScreenId;
  query: QueryState;
  selectedItem: SelectedItemRef | null;
};

export const defaultQueryState: QueryState = {
  dataTypeSearchText: "",
  endpointSearchText: "",
  fileSearchText: "",
  findingsSearchText: "",
  sourceIds: [],
  sinkIds: [],
  sinkTypes: [],
  categories: [],
  sensitivities: [],
  modules: [],
  endpoints: [],
  endpointSubstring: "",
  filePathSubstring: "",
  recordTypes: [],
  hasThirdPartyFlow: null,
  hasLeakageFlow: null,
  hasEndpointExposure: null
};

export const defaultAppViewState: AppViewState = {
  currentScreen: "overview",
  query: defaultQueryState,
  selectedItem: null
};
