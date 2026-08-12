import { ExternalLink } from "lucide-react";

export function GuidelineExternalLink({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-primary hover:underline"
    >
      View on NICE <ExternalLink size={12} />
    </a>
  );
}
