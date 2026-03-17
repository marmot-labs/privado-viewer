import { describe, expect, it } from "vitest";
import { normalizePrivadoScan } from "../privado/normalizePrivadoScan";
import type { PrivadoScan } from "../privado/schema";
import { defaultQueryState } from "../query/queryState";
import { buildDataTypesProjection } from "./dataTypes";
import { buildEndpointsProjection } from "./endpoints";
import { buildFilesProjection } from "./files";
import { buildFlowExplorerProjection } from "./flowExplorer";
import { buildOverviewProjection } from "./overview";

describe("screen projections", () => {
  it("builds overview metadata and top lists from the normalized index", () => {
    const scan = buildScan();
    const index = normalizePrivadoScan(scan);
    const projection = buildOverviewProjection(index, scan, defaultQueryState);

    expect(projection.metadata[0]).toEqual({ label: "Repo", value: "demo-repo" });
    expect(projection.topSources[0]?.id).toBe("AccountPassword");
    expect(projection.topSinks[0]?.id).toBe("fast2sms.com");
  });

  it("filters flow explorer results by endpoint substring", () => {
    const index = normalizePrivadoScan(buildScan());
    const projection = buildFlowExplorerProjection(index, {
      ...defaultQueryState,
      endpointSubstring: "/accounts"
    }, null);

    expect(projection.rows).toHaveLength(1);
    expect(projection.selected?.steps).toHaveLength(2);
  });

  it("builds source-centric and file-centric detail projections", () => {
    const index = normalizePrivadoScan(buildScan());
    const dataTypes = buildDataTypesProjection(index, defaultQueryState, "AccountPassword");
    const files = buildFilesProjection(index, defaultQueryState, "OnlineBanking/UserController.java");

    expect(dataTypes.selected?.linkedSinks).toContain("fast2sms.com");
    expect(dataTypes.selected?.occurrences).toHaveLength(1);
    expect(files.selected?.sourceOccurrences).toHaveLength(1);
    expect(files.selected?.endpointOccurrences).toHaveLength(1);
  });

  it("applies screen-local search filters for data types, endpoints, and files", () => {
    const index = normalizePrivadoScan(buildScan());
    const dataTypes = buildDataTypesProjection(index, { ...defaultQueryState, dataTypeSearchText: "credential" }, null);
    const endpoints = buildEndpointsProjection(index, { ...defaultQueryState, endpointSearchText: "UserController" }, null);
    const files = buildFilesProjection(index, { ...defaultQueryState, fileSearchText: "SmsClient" }, null);

    expect(dataTypes.rows).toHaveLength(1);
    expect(endpoints.rows).toHaveLength(1);
    expect(files.rows).toHaveLength(1);
    expect(files.rows[0]?.filePath).toBe("OnlineBanking/SmsClient.java");
  });
});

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
    sinkProcessing: [
      {
        sinkId: "fast2sms.com",
        sinkName: "fast2sms.com",
        sinkType: "third_parties",
        filePath: "OnlineBanking/SmsClient.java",
        lineNumber: 90,
        columnNumber: 3,
        sample: "fast2sms",
        excerpt: "client.send(password);"
      }
    ],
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
      },
      storages: {}
    },
    probableSinks: ["fast2sms.com"],
    violations: []
  };
}
