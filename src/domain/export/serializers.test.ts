import { describe, expect, it } from "vitest";
import { normalizePrivadoScan } from "../privado/normalizePrivadoScan";
import type { PrivadoScan } from "../privado/schema";
import { defaultQueryState } from "../query/queryState";
import { buildDataTypesProjection } from "../screens/dataTypes";
import { buildFindingsProjection } from "../screens/findings";
import { buildOverviewProjection } from "../screens/overview";
import { buildCsvExport, buildExportFileName, buildJsonExport } from "./serializers";

describe("export serializers", () => {
  it("serializes overview CSV and names files by current screen", () => {
    const scan = buildScan();
    const index = normalizePrivadoScan(scan);
    const overview = buildOverviewProjection(index, scan, defaultQueryState);
    const csv = buildCsvExport({ screen: "overview", projection: overview });

    expect(csv).toContain("\"kind\",\"primary\",\"secondary\",\"value\"");
    expect(buildExportFileName("overview", "csv")).toBe("privado-viewer-overview.csv");
  });

  it("serializes selected source detail as JSON for data types", () => {
    const index = normalizePrivadoScan(buildScan());
    const projection = buildDataTypesProjection(index, defaultQueryState, "AccountPassword");
    const json = buildJsonExport({ screen: "data-types", projection });

    expect(json).toContain("\"id\": \"AccountPassword\"");
    expect(json).toContain("\"linkedSinks\"");
  });

  it("serializes findings rows for CSV and JSON exports", () => {
    const index = normalizePrivadoScan(buildScan());
    const projection = buildFindingsProjection(index, {
      ...defaultQueryState,
      findingsSearchText: "accounts"
    }, null);
    const csv = buildCsvExport({ screen: "findings", projection });
    const json = buildJsonExport({ screen: "findings", projection });

    expect(csv).toContain("\"recordType\",\"sourceId\",\"sinkId\",\"endpoint\",\"filePath\"");
    expect(json).toContain("\"recordType\": \"endpoint-occurrence\"");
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
