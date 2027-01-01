import KpiCard from "../components/common/KpiCard";
import StoryChapter from "../components/story/StoryChapter";
import { money } from "../utils/format";

export default function Story({ data }) {
  const latest = data.kpis.latest;
  const summary = data.story_summary;
  const latestFlagged = data.anomalies.some(
    (item) => item.financial_year === latest.financial_year
  );
  const note = latestFlagged
    ? `${latest.financial_year} · flagged for review`
    : latest.financial_year;

  return (
    <div className="space-y-6">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Latest revenue" value={money(latest.revenue_lakhs)} note={note} />
        <KpiCard
          title={latest.profit_lakhs < 0 ? "Latest loss" : "Latest profit"}
          value={money(latest.profit_lakhs)}
          note={note}
        />
        <KpiCard
          title="Loss years"
          value={summary.loss_years.length}
          note={summary.loss_years.join(", ")}
        />
        <KpiCard
          title="Years to review"
          value={summary.years_to_review.length}
          note={summary.years_to_review.join(", ")}
          type="concern"
        />
      </section>

      <section>
        <h2 className="text-lg font-semibold">The business, year by year</h2>
        <p className="mt-1 text-sm text-slate-600">
          {summary.years_with_accounts} of {summary.years_covered} years have accounts.
          Missing: {summary.missing_years.join(", ") || "none"}. The figures show
          what was filed, not why it changed.
        </p>

        <div className="mt-4 space-y-4">
          {data.story.map((chapter) => (
            <StoryChapter key={chapter.financial_year} chapter={chapter} />
          ))}
        </div>
      </section>
    </div>
  );
}