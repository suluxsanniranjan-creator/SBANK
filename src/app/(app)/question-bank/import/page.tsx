import { ImportWizard } from "./import-wizard";

export default function ImportPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold tracking-tight">Import questions</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Upload a CSV or JSON file of your own SBAs. We&apos;ll parse it, map
        columns, validate every row, and show you exactly what will and
        won&apos;t be imported — nothing malformed is imported silently.
      </p>
      <ImportWizard />
    </div>
  );
}
