import { cn } from "@/lib/utils";

type Tone = "neutral" | "primary" | "success" | "danger" | "warning" | "accent";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-surface-muted text-muted-foreground",
  primary: "bg-primary-tint text-primary",
  success: "bg-success-tint text-success",
  danger: "bg-danger-tint text-danger",
  warning: "bg-warning-tint text-warning",
  accent: "bg-accent-tint text-accent",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        TONE_CLASSES[tone],
        className ?? ""
      )}
    >
      {children}
    </span>
  );
}

export function difficultyTone(difficulty: string): Tone {
  if (difficulty === "EASY") return "success";
  if (difficulty === "HARD") return "danger";
  return "warning";
}

export function statusTone(status: string): Tone {
  switch (status) {
    case "CORRECT":
    case "MASTERED":
      return "success";
    case "INCORRECT":
      return "danger";
    case "FLAGGED":
      return "warning";
    case "SEEN":
      return "accent";
    default:
      return "neutral";
  }
}
