import StatusBadge from "../components/common/StatusBadge";
import { formatDate, checkInfo } from "../utils/format";

const LOG_NAMES = {
  date_format: "Date format",
  duplicate: "Duplicate",
  revision: "Revision",
  unit: "Unit conversion",
};

function Count({ title, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function Found({ found }) {
  return (
    <span
      className={`inline-block rounded-lg border px-3 py-1 text-xs ${
        found
          ? "border-slate-200 bg-slate-100 text-slate-700"
          : "border-dashed border-slate-400 text-slate-500"
      }`}
    >
      {found ? "Found" : "Not found"}
    </span>
  );
}

// The facts of one filing, exactly as the cleaned data holds them
function reported(f) {
  let text = `${f.id}: ${f.form}, filed ${formatDate(f.filed)}`;
  if (f.form === "Accounts") {
    text += `, revenue ${f.revenue.toLocaleString("en-IN")} ${f.unit}`;
    text += `, profit ${f.profit.toLocaleString("en-IN")} ${f.unit}`;
  }
  return text;
}

export default function DataQuality({ data }) {
  const order = ["High priority review", "Review", "Info"];
  const flags = [...data.anomalies].sort(
    (a, b) => order.indexOf(a.severity) - order.indexOf(b.severity)
  );

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Count title="Review and info flags" value={data.kpis.review_flags} />
        <Count title="Filings not found" value={data.kpis.missing_filings} />
        <Count title="Duplicates removed" value={data.kpis.duplicates_removed} />
        <Count title="Revisions applied" value={data.kpis.revisions} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Completeness by year</h2>
        <p className="mt-1 text-xs text-slate-500">
          "Not found" means not in this dataset. It does not prove it was never filed.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Year</th>
                <th className="py-2 pr-3 font-medium">Accounts</th>
                <th className="py-2 font-medium">Annual return</th>
              </tr>
            </thead>
            <tbody>
              {data.completeness.map((row) => (
                <tr key={row.financial_year} className="border-t border-slate-100">
                  <td className="py-2 pr-3">{row.financial_year}</td>
                  <td className="py-2 pr-3"><Found found={row.accounts} /></td>
                  <td className="py-2"><Found found={row.annual_return} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-semibold">Flags explained</h2>
        <p className="mt-1 text-sm text-slate-600">
          A flag asks for a check. It does not mean the filing is wrong.
        </p>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {flags.map((flag) => {
            const [title, meaning] = checkInfo(flag.check);
            const ids = flag.id.split(", ");
            const sources = data.filings.filter((f) => ids.includes(f.id));

            return (
              <article key={`${flag.id}-${flag.check}`} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{title}</h3>
                  <StatusBadge type={flag.severity} />
                </div>

                <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
                  <p className="text-xs font-semibold text-slate-600">Reported</p>
                  {sources.map((f, index) => (
                    <p key={index}>{reported(f)}</p>
                  ))}
                </div>

                <div className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
                  <p className="text-xs font-semibold">Possible concern</p>
                  <p>{flag.detail}</p>
                  <p className="mt-1 text-xs">{meaning}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">What cleaning found or changed</h2>
        <ul className="mt-2 divide-y divide-slate-100 text-sm">
          {data.processing_log.map((item, index) => (
            <li key={index} className="py-2">
              <strong>{item.id}</strong> · {LOG_NAMES[item.type] || item.type}:{" "}
              {item.action_or_detail}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}