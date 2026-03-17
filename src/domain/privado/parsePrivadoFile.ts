import { ZodError } from "zod";
import { privadoScanSchema, type PrivadoScan } from "./schema";
import { collectWarnings, type ParseWarning } from "./warnings";

export type ParseSuccess = {
  ok: true;
  data: PrivadoScan;
  warnings: ParseWarning[];
};

export type ParseFailure = {
  ok: false;
  error: {
    kind: "invalid_json" | "invalid_structure";
    message: string;
  };
};

export type ParseResult = ParseSuccess | ParseFailure;

export function parsePrivadoFile(text: string): ParseResult {
  if (text.trim() === "") {
    return failure("invalid_json", "The selected file is empty.");
  }

  let rawInput: unknown;

  try {
    rawInput = JSON.parse(text);
  } catch {
    return failure("invalid_json", "The selected file is not valid JSON.");
  }

  if (!rawInput || typeof rawInput !== "object" || Array.isArray(rawInput)) {
    return failure(
      "invalid_structure",
      "The selected file must contain a JSON object at the top level."
    );
  }

  try {
    const data = privadoScanSchema.parse(rawInput);

    return {
      ok: true,
      data,
      warnings: collectWarnings(rawInput as Record<string, unknown>, data)
    };
  } catch (error) {
    if (error instanceof ZodError) {
      const issue = error.issues[0];
      const location = issue?.path.length ? ` at '${issue.path.join(".")}'` : "";

      return failure(
        "invalid_structure",
        `The selected file is missing required Privado scan structure${location}.`
      );
    }

    return failure("invalid_structure", "The selected file has an unsupported structure.");
  }
}

function failure(kind: ParseFailure["error"]["kind"], message: string): ParseFailure {
  return {
    ok: false,
    error: { kind, message }
  };
}
