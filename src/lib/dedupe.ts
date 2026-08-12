export function normalizeForDuplicateCheck(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\bmale\b/g, "man")
    .replace(/\bfemale\b/g, "woman")
    .replace(/\s+/g, " ")
    .trim();
}
