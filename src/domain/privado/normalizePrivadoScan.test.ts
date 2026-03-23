import { describe, expect, it } from "vitest";
import { normalizePrivadoScan } from "./normalizePrivadoScan";
import type { PrivadoScan } from "./schema";

describe("normalizePrivadoScan", () => {
  it("normalizes taxonomy metadata and occurrences", () => {
    const index = normalizePrivadoScan(buildScan());

    expect(index.sourceTypesById.AccountPassword.name).toBe("Account Password");
    expect(index.sinkTypesById["storage.db.write"].sinkType).toBe("storages");
    expect(Object.keys(index.sourceOccurrencesById)).toHaveLength(1);
    expect(Object.keys(index.sinkOccurrencesById)).toHaveLength(1);
    expect(Object.keys(index.endpointOccurrencesById)).toHaveLength(1);
  });

  it("flattens flow data into paths and ordered steps", () => {
    const index = normalizePrivadoScan(buildScan());
    const [path] = Object.values(index.flowPathsById);

    expect(path).toBeDefined();
    expect(path.sourceId).toBe("AccountPassword");
    expect(path.sinkId).toBe("storage.db.write");
    expect(path.stepIds).toHaveLength(3);

    const steps = path.stepIds.map((id) => index.flowStepsById[id]);
    expect(steps.map((step) => step.inferredRole)).toEqual(["source", "endpoint", "sink"]);
  });

  it("derives file summaries and connected source and sink ids", () => {
    const index = normalizePrivadoScan(buildScan());
    const summary = index.fileSummariesByPath["OnlineBanking/UserController.java"];

    expect(summary).toBeDefined();
    expect(summary.module).toBe("OnlineBanking");
    expect(summary.sourceOccurrenceIds).toHaveLength(1);
    expect(summary.endpointOccurrenceIds).toHaveLength(1);
    expect(summary.flowStepIds.length).toBeGreaterThan(0);
    expect(summary.sourceIds).toContain("AccountPassword");
    expect(summary.sinkIds).toContain("storage.db.write");
  });

  it("falls back to ids and null modules conservatively", () => {
    const scan = buildScan({
      sources: [{ id: "AccountPassword", name: null, category: null, sensitivity: null }],
      processing: [
        {
          sourceId: "AccountPassword",
          sourceName: null,
          filePath: "UserController.java",
          lineNumber: 12,
          columnNumber: 2,
          sample: null,
          excerpt: null
        }
      ]
    });

    const index = normalizePrivadoScan(scan);
    const summary = index.fileSummariesByPath["UserController.java"];

    expect(index.sourceTypesById.AccountPassword.name).toBe("AccountPassword");
    expect(summary.module).toBeNull();
  });

  it("normalizes collection records even when sourceId is missing", () => {
    const scan = buildScan({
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

    const index = normalizePrivadoScan(scan);
    const [endpointOccurrence] = Object.values(index.endpointOccurrencesById);

    expect(endpointOccurrence).toBeDefined();
    expect(endpointOccurrence.sourceId).toBe("unknown-source");
  });

  it("supports grouped Privado structures with nested occurrences and sink paths", () => {
    const scan = buildScan({
      processing: [
        {
          sourceId: "AccountPassword",
          occurrences: [
            {
              fileName: "BankData/src/main/java/com/common/BankData/entity/Proof.java",
              lineNumber: 38,
              columnNumber: 17,
              sample: "int age",
              excerpt: "private int age;",
              arguments: null
            }
          ]
        } as never
      ],
      sinkProcessing: [
        {
          sinkId: "storage.db.write",
          occurrences: [
            {
              fileName: "BankData/src/main/java/com/common/BankData/service/SmsService.java",
              lineNumber: 44,
              columnNumber: 72,
              sample: "con.getInputStream()",
              excerpt: "con.getInputStream()",
              arguments: null
            }
          ]
        } as never
      ],
      collections: [
        {
          collectionId: "Collections.Annotation.Spring",
          collections: [
            {
              sourceId: "AccountPassword",
              occurrences: [
                {
                  endPoint: "/accounts/add",
                  fileName: "BackOfficeSystem/src/main/java/com/banking/BackOfficeSystem/controller/AccountController.java",
                  lineNumber: 43,
                  columnNumber: 38,
                  sample: "@RequestBody Account account",
                  excerpt: "public ResponseEntity addAccount(@RequestBody Account account)"
                }
              ]
            }
          ]
        } as never
      ],
      dataFlow: {
        storages: [
          {
            sourceId: "AccountPassword",
            sinks: [
              {
                id: "storage.db.write",
                name: "DB Write",
                sinkType: "storages",
                databaseDetails: {
                  dbName: "HdfcBank1",
                  dbVendor: "postgresql",
                  dbLocation: "localhost:5432",
                  dbOperation: "Read",
                  configFile: "/app/code/BackOfficeSystem/src/main/resources/application.properties",
                  schema: null
                },
                paths: [
                  {
                    pathId: "1-2",
                    path: [
                      {
                        fileName: "BankData/src/main/java/com/common/BankData/entity/Account.java",
                        lineNumber: 73,
                        columnNumber: 18,
                        sample: "long accountId",
                        excerpt: "private long accountId;",
                        arguments: null
                      },
                      {
                        fileName: "OnlineBanking/src/main/java/com/banking/OnlineBanking/controller/TransferController.java",
                        lineNumber: 67,
                        columnNumber: 27,
                        endPoint: "/balance/{accountId}",
                        sample: "accountDao.findByAccountId(accountId)",
                        excerpt: "Account account = accountDao.findByAccountId(accountId);",
                        arguments: null
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      } as never
    });

    const index = normalizePrivadoScan(scan);
    const [sourceOccurrence] = Object.values(index.sourceOccurrencesById);
    const [sinkOccurrence] = Object.values(index.sinkOccurrencesById);
    const [endpointOccurrence] = Object.values(index.endpointOccurrencesById);
    const [flowPath] = Object.values(index.flowPathsById);

    expect(sourceOccurrence.evidence.filePath).toContain("Proof.java");
    expect(sinkOccurrence.evidence.filePath).toContain("SmsService.java");
    expect(endpointOccurrence.endpoint).toBe("/accounts/add");
    expect(flowPath.sourceId).toBe("AccountPassword");
    expect(flowPath.sinkId).toBe("storage.db.write");
    expect(flowPath.endpointSet).toContain("/balance/{accountId}");
    expect(index.fileSummariesByPath["OnlineBanking/src/main/java/com/banking/OnlineBanking/controller/TransferController.java"]).toBeDefined();
  });

  it("synthesizes leakage sink metadata from flow data when top-level sinks omit it", () => {
    const scan = buildScan({
      sinks: [],
      sinkProcessing: [],
      dataFlow: {
        leakages: [
          {
            sourceId: "AccountPassword",
            sinks: [
              {
                id: "Leakages.Log.Console",
                name: "Log Console",
                sinkType: "leakages",
                paths: [
                  {
                    path: [
                      {
                        fileName: "OnlineBanking/UserController.java",
                        lineNumber: 42,
                        columnNumber: 7,
                        sample: "password",
                        excerpt: "password = request.getPassword();"
                      },
                      {
                        fileName: "OnlineBanking/AuditLogger.java",
                        lineNumber: 90,
                        columnNumber: 3,
                        sample: "logger.info(password)",
                        excerpt: "logger.info(password);"
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      } as never
    });

    const index = normalizePrivadoScan(scan);

    expect(index.sinkTypesById["Leakages.Log.Console"]).toEqual({
      id: "Leakages.Log.Console",
      name: "Log Console",
      sinkType: "leakages",
      category: null
    });
    expect(Object.values(index.flowPathsById)[0]?.sinkId).toBe("Leakages.Log.Console");
  });
});

function buildScan(overrides: Partial<PrivadoScan> = {}): PrivadoScan {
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
    sinkProcessing: [
      {
        sinkId: "storage.db.write",
        sinkName: "DB Write",
        sinkType: "storages",
        filePath: "BankData/PasswordRepository.java",
        lineNumber: 88,
        columnNumber: 4,
        sample: "save(password)",
        excerpt: "repository.save(password);"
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
      storages: {
        "storage.db.write": [
          {
            sourceId: "AccountPassword",
            sinkId: "storage.db.write",
            sinkType: "storages",
            dbDetails: {
              dbName: "bank",
              dbVendor: "postgres",
              dbLocation: "primary",
              dbOperation: "write",
              configFile: "application.yml",
              schema: "public"
            },
            path: [
              {
                filePath: "OnlineBanking/UserController.java",
                lineNumber: 42,
                columnNumber: 7,
                sample: "password",
                excerpt: "password = request.getPassword();"
              },
              {
                filePath: "OnlineBanking/UserController.java",
                lineNumber: 21,
                columnNumber: 1,
                endpoint: "/accounts",
                sample: "@PostMapping(\"/accounts\")",
                excerpt: "@PostMapping(\"/accounts\")"
              },
              {
                filePath: "BankData/PasswordRepository.java",
                lineNumber: 88,
                columnNumber: 4,
                sample: "save(password)",
                excerpt: "repository.save(password);"
              }
            ]
          }
        ]
      }
    },
    probableSinks: ["storage.db.write"],
    violations: [],
    ...overrides
  };
}
