"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UploadCloud, AlertTriangle, CheckCircle2, FileText } from "lucide-react";
import { bulkImportQuestions, type ImportRow } from "../import-actions";

const TARGET_FIELDS = [
  { key: "question", label: "Question stem", required: true, aliases: ["question", "stem"] },
  { key: "vignette", label: "Vignette", required: false, aliases: ["vignette", "scenario"] },
  { key: "leadIn", label: "Lead-in", required: false, aliases: ["lead_in", "leadin", "lead-in"] },
  { key: "optionA", label: "Option A", required: true, aliases: ["option_a", "optiona", "a"] },
  { key: "optionB", label: "Option B", required: true, aliases: ["option_b", "optionb", "b"] },
  { key: "optionC", label: "Option C", required: true, aliases: ["option_c", "optionc", "c"] },
  { key: "optionD", label: "Option D", required: true, aliases: ["option_d", "optiond", "d"] },
  { key: "optionE", label: "Option E", required: true, aliases: ["option_e", "optione", "e"] },
  { key: "correctAnswer", label: "Correct answer", required: true, aliases: ["correct_answer", "correctanswer", "answer"] },
  { key: "explanation", label: "Explanation", required: true, aliases: ["explanation", "rationale"] },
  { key: "specialty", label: "Specialty", required: true, aliases: ["specialty", "speciality"] },
  { key: "system", label: "System", required: false, aliases: ["system"] },
  { key: "topic", label: "Topic", required: false, aliases: ["topic"] },
  { key: "difficulty", label: "Difficulty", required: false, aliases: ["difficulty"] },
  { key: "source", label: "Source", required: false, aliases: ["source"] },
  { key: "tags", label: "Tags", required: false, aliases: ["tags"] },
] as const;

type RawRow = Record<string, string>;
type ValidatedRow = { row: ImportRow; errors: string[]; index: number };

function guessMapping(headers: string[]) {
  const mapping: Record<string, string> = {};
  for (const field of TARGET_FIELDS) {
    const match = headers.find((h) =>
      (field.aliases as readonly string[]).includes(h.trim().toLowerCase())
    );
    if (match) mapping[field.key] = match;
  }
  return mapping;
}

async function parseFile(file: File): Promise<{ headers: string[]; rows: RawRow[] }> {
  const text = await file.text();
  if (file.name.endsWith(".json")) {
    const data = JSON.parse(text);
    const arr = Array.isArray(data) ? data : [data];
    const headers = Array.from(
      new Set(arr.flatMap((r) => Object.keys(r)))
    );
    return {
      headers,
      rows: arr.map((r) => {
        const out: RawRow = {};
        headers.forEach((h) => (out[h] = String(r[h] ?? "")));
        return out;
      }),
    };
  }

  // CSV
  const Papa = (await import("papaparse")).default;
  const parsed = Papa.parse<RawRow>(text, {
    header: true,
    skipEmptyLines: true,
  });
  const headers = parsed.meta.fields ?? [];
  return { headers, rows: parsed.data };
}

export function ImportWizard() {
  const router = useRouter();
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<RawRow[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [fileName, setFileName] = useState<string>("");
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; skippedDuplicates: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setResult(null);
    try {
      const { headers, rows } = await parseFile(file);
      setHeaders(headers);
      setRawRows(rows);
      setMapping(guessMapping(headers));
      setFileName(file.name);
    } catch {
      setError("Could not parse this file. Check it is valid CSV or JSON.");
    }
  }

  const validated: ValidatedRow[] = useMemo(() => {
    return rawRows.map((raw, index) => {
      const get = (key: string) => (mapping[key] ? raw[mapping[key]] ?? "" : "");
      const row: ImportRow = {
        question: get("question").trim(),
        vignette: get("vignette").trim(),
        leadIn: get("leadIn").trim(),
        optionA: get("optionA").trim(),
        optionB: get("optionB").trim(),
        optionC: get("optionC").trim(),
        optionD: get("optionD").trim(),
        optionE: get("optionE").trim(),
        correctAnswer: get("correctAnswer").trim(),
        explanation: get("explanation").trim(),
        specialty: get("specialty").trim(),
        system: get("system").trim(),
        topic: get("topic").trim(),
        difficulty: get("difficulty").trim(),
        source: get("source").trim(),
        tags: get("tags").trim(),
      };

      const errors: string[] = [];
      for (const field of TARGET_FIELDS) {
        if (field.required && !row[field.key as keyof ImportRow]) {
          errors.push(`Missing ${field.label.toLowerCase()}`);
        }
      }
      const options = [row.optionA, row.optionB, row.optionC, row.optionD, row.optionE];
      const validLabels = ["A", "B", "C", "D", "E"];
      const isLabel = validLabels.includes(row.correctAnswer.toUpperCase());
      const matchesText = options.some(
        (o) => o.toLowerCase() === row.correctAnswer.toLowerCase()
      );
      if (row.correctAnswer && !isLabel && !matchesText) {
        errors.push("Correct answer must be A–E or match one option's text exactly");
      }

      return { row, errors, index };
    });
  }, [rawRows, mapping]);

  const validRows = validated.filter((v) => v.errors.length === 0);
  const invalidRows = validated.filter((v) => v.errors.length > 0);

  async function handleImport() {
    setImporting(true);
    setError(null);
    try {
      const res = await bulkImportQuestions(
        validRows.map((v) => v.row),
        { skipDuplicates }
      );
      setResult(res);
    } catch {
      setError("Import failed. Please check your data and try again.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-dashed border-border-strong bg-surface p-8 text-center">
        <UploadCloud size={28} className="mx-auto text-muted-foreground" />
        <p className="mt-2 text-sm font-medium">
          {fileName || "Upload a CSV or JSON file"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Expected columns: question, option_a…option_e, correct_answer,
          explanation, specialty, topic, difficulty, source, tags
        </p>
        <label className="focus-ring mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover">
          <FileText size={15} />
          Choose file
          <input
            type="file"
            accept=".csv,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
        </label>
      </div>

      {error && (
        <p className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">{error}</p>
      )}

      {headers.length > 0 && !result && (
        <>
          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="mb-3 text-sm font-semibold">Column mapping</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TARGET_FIELDS.map((field) => (
                <label key={field.key} className="block">
                  <span className="text-xs font-medium text-muted-foreground">
                    {field.label}
                    {field.required && <span className="text-danger"> *</span>}
                  </span>
                  <select
                    value={mapping[field.key] ?? ""}
                    onChange={(e) =>
                      setMapping((m) => ({ ...m, [field.key]: e.target.value }))
                    }
                    className="focus-ring mt-1 w-full rounded-lg border border-border bg-surface-muted px-2.5 py-1.5 text-sm"
                  >
                    <option value="">— not mapped —</option>
                    {headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Preview & validation</h2>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-success">
                  <CheckCircle2 size={13} /> {validRows.length} valid
                </span>
                {invalidRows.length > 0 && (
                  <span className="flex items-center gap-1 text-danger">
                    <AlertTriangle size={13} /> {invalidRows.length} invalid
                  </span>
                )}
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto rounded-lg border border-border">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-surface-muted">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Question</th>
                    <th className="px-3 py-2">Specialty</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {validated.map((v) => (
                    <tr key={v.index} className="border-t border-border">
                      <td className="px-3 py-2 text-muted-foreground">{v.index + 1}</td>
                      <td className="max-w-xs truncate px-3 py-2">
                        {v.row.question || <em className="text-muted-foreground">empty</em>}
                      </td>
                      <td className="px-3 py-2">{v.row.specialty}</td>
                      <td className="px-3 py-2">
                        {v.errors.length === 0 ? (
                          <span className="text-success">Ready</span>
                        ) : (
                          <span className="text-danger" title={v.errors.join("; ")}>
                            {v.errors[0]}
                            {v.errors.length > 1 ? ` (+${v.errors.length - 1} more)` : ""}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <label className="mt-4 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={skipDuplicates}
                onChange={(e) => setSkipDuplicates(e.target.checked)}
              />
              Skip likely duplicates of existing questions (recommended)
            </label>

            <button
              type="button"
              onClick={handleImport}
              disabled={validRows.length === 0 || importing}
              className="focus-ring mt-4 w-full rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
            >
              {importing
                ? "Importing…"
                : `Import ${validRows.length} valid question${validRows.length === 1 ? "" : "s"}`}
            </button>
          </div>
        </>
      )}

      {result && (
        <div className="rounded-xl border border-success/30 bg-success-tint p-6 text-center">
          <CheckCircle2 size={24} className="mx-auto text-success" />
          <p className="mt-2 text-sm font-medium text-success">
            Imported {result.imported} of {result.total} valid questions.
          </p>
          {result.skippedDuplicates > 0 && (
            <p className="mt-1 text-xs text-success/80">
              Skipped {result.skippedDuplicates} likely duplicate(s).
            </p>
          )}
          <button
            onClick={() => router.push("/question-bank")}
            className="focus-ring mt-4 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            View question bank
          </button>
        </div>
      )}

      <Link href="/question-bank" className="block text-center text-xs text-muted-foreground hover:underline">
        Cancel and go back
      </Link>
    </div>
  );
}
