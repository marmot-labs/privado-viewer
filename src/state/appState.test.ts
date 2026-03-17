import { describe, expect, it } from "vitest";
import { normalizePrivadoScan } from "../domain/privado/normalizePrivadoScan";
import type { PrivadoScan } from "../domain/privado/schema";
import { validateSelectedItem } from "./appState";

// AC-005: hardening changes stay covered by repository verification gates and low-level tests.
describe("validateSelectedItem", () => {
  it("preserves selections before a scan is loaded and clears stale selections once an index exists", () => {
    const selection = { type: "source" as const, id: "AccountPassword" };

    expect(validateSelectedItem(null, selection)).toEqual(selection);

    const index = normalizePrivadoScan(buildScan());
    expect(validateSelectedItem(index, selection)).toEqual(selection);
    expect(validateSelectedItem(index, { type: "source", id: "MissingSource" })).toBeNull();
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
    sources: [{ id: "AccountPassword", name: "Account Password", category: "credentials", sensitivity: "high" }],
    sinks: [],
    processing: [],
    sinkProcessing: [],
    collections: [],
    dataFlow: {},
    probableSinks: [],
    violations: []
  };
}
