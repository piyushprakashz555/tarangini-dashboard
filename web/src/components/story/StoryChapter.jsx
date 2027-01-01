import StatusBadge from "../common/StatusBadge";
import { money, percent, checkInfo } from "../../utils/format";

function Figure({ label, value, red = false }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className={`font-semibold ${red ? "text-red-600" : ""}`}>{value}</dd>
    </div>
  );
}

export default function StoryChapter({ chapter }) {
  const isMissing = chapter.type === "missing";
  const badges = chapter.type === "check" ? [...chapter.tags, "check"] : chapter.tags;

  return (
    <article
      className={`rounded-xl border bg-white p-4 sm:p-5 ${
        isMissing ? "border-dashed border-slate-400" : "border-slate-200"
      }`}
    >
      <p className="text-sm font-medium text-indigo-700">{chapter.financial_year}</p>
      <h3 className="text-lg font-semibold">{chapter.headline}</h3>

      <div className="mt-2 flex flex-wrap gap-2">
        {badges.map((tag) => (
          <StatusBadge key={tag} type={tag} />
        ))}
      </div>

      <p className="mt-3 text-sm text-slate-600">{chapter.text}</p>

      {!isMissing && (
        <div className="mt-4 rounded-lg bg-slate-50 p-3">
          <p className="mb-2 text-xs font-semibold text-slate-600">
            Reported in filing {chapter.filing_id}
          </p>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Figure label="Revenue" value={money(chapter.revenue_lakhs)} />
            <Figure
              label={chapter.profit_lakhs < 0 ? "Loss" : "Profit"}
              value={money(chapter.profit_lakhs)}
              red={chapter.profit_lakhs < 0}
            />
            <Figure label="Revenue change" value={percent(chapter.revenue_change_pct)} />
          </dl>
        </div>
      )}

      {chapter.flags.length > 0 && (
        <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3">
          <p className="text-xs font-semibold text-amber-900">Possible concerns</p>
          <ul className="mt-2 space-y-2 text-sm text-amber-950">
            {chapter.flags.map((flag) => (
              <li key={flag.check}>
                <strong>{checkInfo(flag.check)[0]}:</strong> {flag.detail}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}