export type QuestionStatusLabel =
  | "UNSEEN"
  | "CORRECT"
  | "INCORRECT"
  | "MASTERED"
  | "SEEN";

/**
 * Derives a question's revision status for a user from their attempt history.
 * Mastered = 3+ correct attempts in a row with the most recent attempts correct.
 */
export function deriveQuestionStatus(
  attemptsChronological: { isCorrect: boolean }[]
): QuestionStatusLabel {
  if (attemptsChronological.length === 0) return "UNSEEN";

  const last = attemptsChronological[attemptsChronological.length - 1];
  const lastThree = attemptsChronological.slice(-3);
  const masteredStreak =
    lastThree.length === 3 && lastThree.every((a) => a.isCorrect);

  if (masteredStreak) return "MASTERED";
  return last.isCorrect ? "CORRECT" : "INCORRECT";
}
