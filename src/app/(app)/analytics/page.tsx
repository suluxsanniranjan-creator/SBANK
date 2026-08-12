import { auth } from "@/auth";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getOverviewStats,
  getSpecialtyPerformance,
  getTopicPerformance,
  getDailyActivity,
  getAverageTimePerQuestion,
  getStreak,
} from "@/lib/stats";
import { SpecialtyBarChart } from "@/components/charts/specialty-bar-chart";
import { ActivityLineChart } from "@/components/charts/activity-line-chart";

function topicStrength(accuracy: number, attempts: number): { label: string; tone: "success" | "warning" | "danger" | "neutral" } {
  if (attempts === 0) return { label: "Unattempted", tone: "neutral" };
  if (accuracy >= 80) return { label: "Strong", tone: "success" };
  if (accuracy >= 60) return { label: "Moderate", tone: "warning" };
  return { label: "Weak", tone: "danger" };
}

export default async function AnalyticsPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [overview, specialties, topics, activity, avgTime, streak] = await Promise.all([
    getOverviewStats(userId),
    getSpecialtyPerformance(userId),
    getTopicPerformance(userId),
    getDailyActivity(userId, 14),
    getAverageTimePerQuestion(userId),
    getStreak(userId),
  ]);

  const attemptedSpecialties = specialties.filter((s) => s.attempted > 0);
  const totalQuestionsPerDay =
    activity.reduce((sum, d) => sum + d.questions, 0) / (activity.length || 1);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A detailed look at how your revision is going.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <MiniStat label="Attempted" value={overview.totalAttempts} />
        <MiniStat label="Accuracy" value={`${overview.accuracy}%`} />
        <MiniStat label="Avg time / question" value={`${avgTime}s`} />
        <MiniStat label="Questions / day (14d)" value={totalQuestionsPerDay.toFixed(1)} />
        <MiniStat label="Study streak" value={`${streak}d`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Activity" subtitle="Questions answered over the last 14 days." />
          <ActivityLineChart data={activity} />
        </Card>
        <Card>
          <CardHeader title="Accuracy by specialty" />
          {attemptedSpecialties.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Answer some questions to see your breakdown here.
            </p>
          ) : (
            <SpecialtyBarChart
              data={attemptedSpecialties.map((s) => ({ name: s.name, accuracy: s.accuracy }))}
            />
          )}
        </Card>
      </div>

      <Card>
        <CardHeader title="Performance by topic" subtitle="A heatmap of where you're strong, moderate or weak." />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="py-2 pr-4">Topic</th>
                <th className="py-2 pr-4">Specialty</th>
                <th className="py-2 pr-4 text-right">Questions</th>
                <th className="py-2 pr-4 text-right">Accuracy</th>
                <th className="py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {topics
                .filter((t) => t.questionCount > 0)
                .map((t) => {
                  const strength = topicStrength(t.accuracy, t.attempts);
                  return (
                    <tr key={t.id} className="border-b border-border last:border-0">
                      <td className="py-2 pr-4 font-medium">{t.name}</td>
                      <td className="py-2 pr-4 text-muted-foreground">{t.specialtyName}</td>
                      <td className="py-2 pr-4 text-right">{t.questionCount}</td>
                      <td className="py-2 pr-4 text-right">
                        {t.attempts > 0 ? `${t.accuracy}%` : "—"}
                      </td>
                      <td className="py-2 text-right">
                        <Badge tone={strength.tone}>{strength.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-xl font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
