"use client";

type Specialty = { id: string; name: string };
type System = { id: string; name: string };
type Topic = { id: string; name: string; specialty: { name: string } };

type OptionInitial = {
  label: string;
  text: string;
  isCorrect: boolean;
  explanation: string | null;
};

export type QuestionInitial = {
  stem: string;
  vignette: string | null;
  leadIn: string;
  explanation: string;
  learningPoints: string[];
  references: string[];
  difficulty: string;
  status: string;
  niceReference: string | null;
  specialtyId: string;
  systemId: string | null;
  topicId: string | null;
  options: OptionInitial[];
  tags: string[];
};

export function QuestionForm({
  action,
  specialties,
  systems,
  topics,
  initial,
}: {
  action: (formData: FormData) => void;
  specialties: Specialty[];
  systems: System[];
  topics: Topic[];
  initial?: QuestionInitial;
}) {
  const opt = (label: string) =>
    initial?.options.find((o) => o.label === label);
  const correctLabel =
    initial?.options.find((o) => o.isCorrect)?.label ?? "A";

  return (
    <form action={action} className="space-y-6">
      <Section title="Question">
        <Field label="Clinical vignette (optional)">
          <textarea
            name="vignette"
            rows={2}
            defaultValue={initial?.vignette ?? ""}
            className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Question stem" required>
          <textarea
            name="stem"
            rows={3}
            required
            defaultValue={initial?.stem ?? ""}
            className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Lead-in question" required>
          <input
            name="leadIn"
            required
            defaultValue={initial?.leadIn ?? ""}
            placeholder="What is the most appropriate next step?"
            className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </Field>
      </Section>

      <Section title="Answer options">
        <p className="text-xs text-muted-foreground">
          Select the correct answer using the radio button beside it.
        </p>
        {["A", "B", "C", "D", "E"].map((label) => (
          <div key={label} className="rounded-lg border border-border p-3">
            <div className="flex items-center gap-2">
              <input
                type="radio"
                name="correctAnswer"
                value={label}
                defaultChecked={correctLabel === label}
                required
                className="size-4"
              />
              <span className="text-sm font-semibold">{label}</span>
              <input
                name={`option${label}`}
                required
                defaultValue={opt(label)?.text ?? ""}
                placeholder={`Option ${label} text`}
                className="focus-ring flex-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm"
              />
            </div>
            <input
              name={`optionExplanation${label}`}
              defaultValue={opt(label)?.explanation ?? ""}
              placeholder="Why this option is right/wrong (optional)"
              className="focus-ring mt-2 w-full rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs"
            />
          </div>
        ))}
      </Section>

      <Section title="Explanation & learning">
        <Field label="Explanation" required>
          <textarea
            name="explanation"
            rows={3}
            required
            defaultValue={initial?.explanation ?? ""}
            className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Key learning points (one per line)">
          <textarea
            name="learningPoints"
            rows={3}
            defaultValue={initial?.learningPoints.join("\n") ?? ""}
            className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </Field>
        <Field label="References (one per line)">
          <textarea
            name="references"
            rows={2}
            defaultValue={initial?.references.join("\n") ?? ""}
            className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </Field>
        <Field label="NICE reference (optional, e.g. NG106)">
          <input
            name="niceReference"
            defaultValue={initial?.niceReference ?? ""}
            className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </Field>
      </Section>

      <Section title="Classification">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Specialty" required>
            <select
              name="specialtyId"
              required
              defaultValue={initial?.specialtyId ?? ""}
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="" disabled>
                Select specialty
              </option>
              {specialties.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="System">
            <select
              name="systemId"
              defaultValue={initial?.systemId ?? ""}
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="">None</option>
              {systems.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Topic">
            <select
              name="topicId"
              defaultValue={initial?.topicId ?? ""}
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="">None</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.specialty.name} — {t.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Difficulty">
            <select
              name="difficulty"
              defaultValue={initial?.difficulty ?? "MEDIUM"}
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </Field>
          <Field label="Tags (comma separated)">
            <input
              name="tags"
              defaultValue={initial?.tags.join(", ") ?? ""}
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          </Field>
          <Field label="Status">
            <select
              name="status"
              defaultValue={initial?.status ?? "PUBLISHED"}
              className="focus-ring w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </Field>
        </div>
      </Section>

      <button
        type="submit"
        className="focus-ring w-full rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
      >
        Save question
      </button>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">
        {label}
        {required && <span className="text-danger"> *</span>}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
