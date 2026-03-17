import { describe, expect, it } from "vitest";
import { normalizePrivadoScan } from "../privado/normalizePrivadoScan";
import type { PrivadoScan } from "../privado/schema";
import { defaultQueryState } from "../query/queryState";
import { buildFindingsProjection } from "./findings";

describe("findings projection", () => {
  it("builds unified findings rows across evidence record types", () => {
    const index = normalizePrivadoScan(buildScan());
    const projection = buildFindingsProjection(index, defaultQueryState, null);

    expect(projection.rows.some((row) => row.recordType === "source-occurrence")).toBe(true);
    expect(projection.rows.some((row) => row.recordType === "endpoint-occurrence")).toBe(true);
    expect(projection.rows.some((row) => row.recordType === "flow-path")).toBe(true);
    expect(projection.emptyState).toBeNull();
    expect(projection.selected).toEqual(projection.rows[0]);
  });

  it("filters findings by record type and captures the matched field for search text", () => {
    const index = normalizePrivadoScan(buildScan());
    const projection = buildFindingsProjection(index, {
      ...defaultQueryState,
      recordTypes: ["flow-step"],
      findingsSearchText: "client.send"
    }, null);

    expect(projection.rows).toHaveLength(1);
    expect(projection.rows[0].recordType).toBe("flow-step");
    expect(projection.rows[0].matchedField).toBe("excerpt");
  });

  it("distinguishes filtered-out empty states from absent data", () => {
    const index = normalizePrivadoScan(buildScan());
    const filtered = buildFindingsProjection(index, {
      ...defaultQueryState,
      findingsSearchText: "no-match"
    }, null);

    expect(filtered.emptyState?.title).toBe("No findings match the current filters");
  });

  it("preserves an explicit findings selection when the selected row remains visible", () => {
    const index = normalizePrivadoScan(buildScan());
    const seeded = buildFindingsProjection(index, defaultQueryState, null);
    const selectedRow = seeded.rows.find((row) => row.recordType === "endpoint-occurrence");

    expect(selectedRow).toBeTruthy();

    const projection = buildFindingsProjection(index, defaultQueryState, {
      type: selectedRow!.recordType,
      id: selectedRow!.id
    });

    expect(projection.selected).toEqual(selectedRow);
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
      }
    },
    probableSinks: ["fast2sms.com"],
    violations: []
  };
}
