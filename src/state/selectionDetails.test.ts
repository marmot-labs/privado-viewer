import { describe, expect, it } from "vitest";
import { normalizePrivadoScan } from "../domain/privado/normalizePrivadoScan";
import { parsePrivadoFile } from "../domain/privado/parsePrivadoFile";
import { describeSelection } from "./selectionDetails";

const SAMPLE_SCAN = JSON.stringify({
  repoName: "viewer",
  language: "typescript",
  sources: [
    {
      id: "email",
      name: "Email",
      category: "contact",
      sensitivity: "high"
    }
  ],
  sinks: [
    {
      id: "segment",
      name: "Segment",
      category: "analytics",
      sinkType: "third_parties"
    }
  ],
  processing: [
    {
      sourceId: "email",
      sourceName: "Email",
      filePath: "src/user.ts",
      lineNumber: 12,
      excerpt: "email = input.email"
    }
  ],
  sinkProcessing: [
    {
      sinkId: "segment",
      sinkName: "Segment",
      sinkType: "third_parties",
      filePath: "src/track.ts",
      lineNumber: 44,
      excerpt: "analytics.track(email)"
    }
  ],
  collections: [
    {
      collectionId: "users-api",
      endpoint: "/api/users",
      sourceId: "email",
      filePath: "src/routes.ts",
      lineNumber: 21
    }
  ],
  dataFlow: {
    third_parties: [
      {
        sourceId: "email",
        sinkId: "segment",
        sinkType: "third_parties",
        path: [
          {
            filePath: "src/user.ts",
            lineNumber: 12,
            excerpt: "email = input.email"
          },
          {
            filePath: "src/track.ts",
            lineNumber: 44,
            excerpt: "analytics.track(email)"
          }
        ]
      }
    ]
  },
  probableSinks: [],
  violations: []
});

function buildIndex() {
  const parsed = parsePrivadoFile(SAMPLE_SCAN);

  if (!parsed.ok) {
    throw new Error("expected sample scan to parse");
  }

  return normalizePrivadoScan(parsed.data);
}

describe("describeSelection", () => {
  it("returns detail lines for sink selections", () => {
    const index = buildIndex();
    const detail = describeSelection(index, "sink", "segment");

    expect(detail).toEqual({
      title: "Segment",
      lines: [
        "Sink ID: segment",
        "Sink type: third_parties",
        "Category: analytics",
        "Sink occurrences: 1",
        "Flow paths: 1"
      ]
    });
  });
});
