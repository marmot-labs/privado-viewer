import { describe, expect, it } from "vitest";
import { parsePrivadoFile } from "./parsePrivadoFile";

describe("parsePrivadoFile", () => {
  it("accepts a valid scan and preserves parsed data", () => {
    const result = parsePrivadoFile(JSON.stringify(buildValidScan()));

    expect(result.ok).toBe(true);

    if (result.ok) {
      expect(result.data.repoName).toBe("demo-repo");
      expect(result.data.processing).toHaveLength(1);
    }
  });

  it("rejects malformed JSON", () => {
    const result = parsePrivadoFile("{invalid");

    expect(result).toEqual({
      ok: false,
      error: {
        kind: "invalid_json",
        message: "The selected file is not valid JSON."
      }
    });
  });

  it("tolerates nullable metadata fields", () => {
    const result = parsePrivadoFile(
      JSON.stringify(
        buildValidScan({
          localScanPath: null,
          privadoCLIVersion: null,
          privadoCoreVersion: null,
          privadoMainVersion: null,
          privadoLanguageEngineVersion: null,
          gitMetadata: {
            branchName: null,
            commitId: null,
            remoteUrl: null
          }
        })
      )
    );

    expect(result.ok).toBe(true);
  });

  it("generates warnings for partial but usable scans", () => {
    const partialScan = buildValidScan({
      sinks: [
        {
          id: "third-party.sms",
          name: "SMS Service",
          sinkType: "vendor_api",
          category: "third_party"
        }
      ]
    }) as Record<string, unknown>;

    delete partialScan.collections;
    delete partialScan.violations;

    const result = parsePrivadoFile(JSON.stringify(partialScan));

    expect(result.ok).toBe(true);

    if (result.ok) {
      expect(result.warnings.map((warning) => warning.code)).toEqual(
        expect.arrayContaining([
          "missing_optional_section",
          "unsupported_sink_type",
          "empty_flow_groups"
        ])
      );
    }
  });

  it("rejects scans that are missing required top-level sections", () => {
    const invalidScan = buildValidScan() as Record<string, unknown>;
    delete invalidScan.sources;

    const result = parsePrivadoFile(JSON.stringify(invalidScan));

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.error.kind).toBe("invalid_structure");
    }
  });

  it("accepts collection records that omit sourceId", () => {
    const scan = buildValidScan({
      collections: [
        {
          collectionId: "Collections.Annotation.Spring",
          endpoint: "/accounts",
          filePath: "OnlineBanking/UserController.java",
          lineNumber: 21,
          columnNumber: 1,
          sample: "@PostMapping(\"/accounts\")",
          excerpt: "@PostMapping(\"/accounts\")"
        }
      ]
    });

    const result = parsePrivadoFile(JSON.stringify(scan));

    expect(result.ok).toBe(true);
  });
});

function buildValidScan(overrides: Record<string, unknown> = {}) {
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
    collections: [],
    dataFlow: {
      storages: []
    },
    probableSinks: [],
    violations: [],
    ...overrides
  };
}
