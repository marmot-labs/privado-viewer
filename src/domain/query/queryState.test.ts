import { describe, expect, it } from "vitest";
import { normalizePrivadoScan } from "../privado/normalizePrivadoScan";
import type { PrivadoScan } from "../privado/schema";
import { defaultAppViewState, type AppViewState } from "./queryState";
import {
  deserializeViewStateFromSearchParams,
  loadViewStateFromLocalStorage,
  normalizeQueryState,
  serializeViewStateToSearchParams
} from "./persistence";
import { getFlowPaths, getSourceList, getSummaryCounts } from "./selectors";

describe("phase three query layer", () => {
  it("filters sources and flow paths through shared query state", () => {
    const index = normalizePrivadoScan(buildScan());
    const query = {
      ...defaultAppViewState.query,
      sourceIds: ["AccountPassword"],
      hasThirdPartyFlow: true
    };

    const sources = getSourceList(index, query);
    const flowPaths = getFlowPaths(index, query);

    expect(sources).toHaveLength(1);
    expect(flowPaths).toHaveLength(1);
    expect(flowPaths[0].sinkType).toBe("third_parties");
  });

  it("round trips view state through URL params", () => {
    const state: AppViewState = {
      currentScreen: "flow-explorer",
      query: {
        ...defaultAppViewState.query,
        endpointSearchText: "accounts",
        findingsSearchText: "AccountPassword",
        sourceIds: ["AccountPassword"],
        modules: ["OnlineBanking"],
        endpointSubstring: "/accounts",
        hasThirdPartyFlow: true
      },
      selectedItem: {
        type: "flow-path",
        id: "flow-path-1"
      }
    };

    const serialized = serializeViewStateToSearchParams(state);
    const hydrated = deserializeViewStateFromSearchParams(serialized);

    expect(hydrated.currentScreen).toBe("flow-explorer");
    expect(hydrated.query.sourceIds).toEqual(["AccountPassword"]);
    expect(hydrated.query.modules).toEqual(["OnlineBanking"]);
    expect(hydrated.query.endpointSearchText).toBe("accounts");
    expect(hydrated.query.findingsSearchText).toBe("AccountPassword");
    expect(hydrated.query.endpointSubstring).toBe("/accounts");
    expect(hydrated.selectedItem).toEqual({ type: "flow-path", id: "flow-path-1" });
  });

  it("restores view state from local storage payloads conservatively", () => {
    const storage = new FakeStorage();
    storage.setItem(
      "privado-viewer:view-state",
      JSON.stringify({
        currentScreen: "files",
        query: {
          ...defaultAppViewState.query,
          filePathSubstring: "UserController"
        },
        selectedItem: {
          type: "file",
          id: "OnlineBanking/UserController.java"
        }
      })
    );

    const hydrated = loadViewStateFromLocalStorage(storage as Storage);

    expect(hydrated?.currentScreen).toBe("files");
    expect(hydrated?.query.filePathSubstring).toBe("UserController");
  });

  it("drops unsupported selected-item types from local storage payloads", () => {
    const storage = new FakeStorage();
    storage.setItem(
      "privado-viewer:view-state",
      JSON.stringify({
        currentScreen: "files",
        query: defaultAppViewState.query,
        selectedItem: {
          type: "not-real",
          id: "whatever"
        }
      })
    );

    const hydrated = loadViewStateFromLocalStorage(storage as Storage);

    expect(hydrated?.selectedItem).toBeNull();
  });

  it("normalizes duplicate and unsupported persisted query values conservatively", () => {
    const normalized = normalizeQueryState({
      ...defaultAppViewState.query,
      sourceIds: ["AccountPassword", "AccountPassword"],
      recordTypes: ["flow-step", "flow-step", "not-real" as never]
    });

    expect(normalized.sourceIds).toEqual(["AccountPassword"]);
    expect(normalized.recordTypes).toEqual(["flow-step"]);
  });

  it("derives summary counts from filtered selector output", () => {
    const index = normalizePrivadoScan(buildScan());
    const counts = getSummaryCounts(index, {
      ...defaultAppViewState.query,
      modules: ["OnlineBanking"]
    });

    expect(counts.sourceTypes).toBe(1);
    expect(counts.flowPaths).toBe(2);
    expect(counts.files).toBe(2);
  });
});

class FakeStorage {
  private readonly values = new Map<string, string>();

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }

  removeItem(key: string) {
    this.values.delete(key);
  }

  clear() {
    this.values.clear();
  }

  key(index: number) {
    return Array.from(this.values.keys())[index] ?? null;
  }

  get length() {
    return this.values.size;
  }
}

function buildScan(): PrivadoScan {
  return {
    repoName: "demo-repo",
    language: "java",
    createdAt: 1710000000,
    localScanPath: "/tmp/demo",
    privadoCLIVersion: "1.0.0",
    privadoCoreVersion: "1.0.0",
    privadoMainVersion: "1.0.0",
    privadoLanguageEngineVersion: "1.0.0",
    gitMetadata: {
      branchName: "main",
      commitId: "abc123",
      remoteUrl: "git@example.com/demo.git"
    },
    sources: [
      {
        id: "AccountPassword",
        name: "Account Password",
        category: "credentials",
        sensitivity: "high"
      }
    ],
    sinks: [
      {
        id: "storage.db.write",
        name: "DB Write",
        sinkType: "storages",
        category: "database"
      },
      {
        id: "fast2sms.com",
        name: "fast2sms.com",
        sinkType: "third_parties",
        category: "vendor"
      }
    ],
    processing: [
      {
        sourceId: "AccountPassword",
        sourceName: "Account Password",
        filePath: "OnlineBanking/UserController.java",
        lineNumber: 42,
        columnNumber: 7,
        sample: "password",
        excerpt: "password = request.getPassword();"
      }
    ],
    sinkProcessing: [],
    collections: [
      {
        sourceId: "AccountPassword",
        collectionId: "Collections.Annotation.Spring",
        endpoint: "/accounts",
        filePath: "OnlineBanking/UserController.java",
        lineNumber: 21,
        columnNumber: 1,
        sample: "@PostMapping(\"/accounts\")",
        excerpt: "@PostMapping(\"/accounts\")"
      }
    ],
    dataFlow: {
      storages: {
        "storage.db.write": [
          {
            sourceId: "AccountPassword",
            sinkId: "storage.db.write",
            sinkType: "storages",
            path: [
              {
                filePath: "OnlineBanking/UserController.java",
                lineNumber: 42,
                columnNumber: 7,
                sample: "password",
                excerpt: "password = request.getPassword();"
              }
            ]
          }
        ]
      },
      third_parties: {
        "fast2sms.com": [
          {
            sourceId: "AccountPassword",
            sinkId: "fast2sms.com",
            sinkType: "third_parties",
            path: [
              {
                filePath: "OnlineBanking/UserController.java",
                lineNumber: 42,
                columnNumber: 7,
                sample: "password",
                excerpt: "password = request.getPassword();"
              },
              {
                filePath: "OnlineBanking/SmsClient.java",
                lineNumber: 90,
                columnNumber: 3,
                endpoint: "/accounts",
                sample: "fast2sms",
                excerpt: "client.send(password);"
              }
            ]
          }
        ]
      }
    },
    probableSinks: ["fast2sms.com"],
    violations: []
  };
}
