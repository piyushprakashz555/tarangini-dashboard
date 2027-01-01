import RevenueChart from "../components/charts/RevenueChart";
import ProfitChart from "../components/charts/ProfitChart";
import StatusBadge from "../components/common/StatusBadge";
import { money, percent, formatDate } from "../utils/format";

const HEADINGS = [
  "Year", "Filing", "Filed on", "Revenue as filed", "Profit as filed",
  "Revenue", "Profit", "Revenue change", "Status",
];

export default function Financials({ data }) {
  const asFiled = (value, unit) => `${value.toLocaleString("en-IN")} ${unit}`;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-2">
        <RevenueChart story={data.story} />
        <ProfitChart story={data.story} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Financial table</h2>
        <p className="mt-1 text-xs text-slate-500">
          "As filed" shows the reported numbers. Converted amounts and revenue
          change are calculated from them.
        </p>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                {HEADINGS.map((heading) => (
                  <th key={heading} className="px-3 py-2 font-medium">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.story.map((chapter) => {
                const year = chapter.financial_year;
                const row = data.financials.find((r) => r.financial_year === year);

                if (!row) {
                  return (
                    <tr key={year} className="border-b border-slate-100 text-slate-500">
                      <td className="px-3 py-2">{year}</td>
                      <td className="px-3 py-2" colSpan={7}>No accounts in the dataset</td>
                      <td className="px-3 py-2"><StatusBadge type="missing" /></td>
                    </tr>
                  );
                }

                const needsReview = data.anomalies.some(
                  (a) => a.financial_year === year && a.severity !== "Info"
                );
                const hasInfo = data.anomalies.some(
                  (a) => a.financial_year === year && a.severity === "Info"
                );

                return (
                  <tr key={year} className={`border-b border-slate-100 ${needsReview ? "bg-amber-50" : ""}`}>
                    <td className="px-3 py-2 font-medium">{year}</td>
                    <td className="px-3 py-2">{row.id}</td>
                    <td className="px-3 py-2">{formatDate(row.filed)}</td>
                    <td className="px-3 py-2">{asFiled(row.revenue, row.unit)}</td>
                    <td className="px-3 py-2">{asFiled(row.profit, row.unit)}</td>
                    <td className="px-3 py-2">{money(row.revenue_lakhs)}</td>
                    <td className={`px-3 py-2 ${row.profit_lakhs < 0 ? "text-red-600" : ""}`}>
                      {money(row.profit_lakhs)}
                    </td>
                    <td className="px-3 py-2">{percent(chapter.revenue_change_pct)}</td>
                    <td className="space-x-1 px-3 py-2">
                      {needsReview && <StatusBadge type="unusual" />}
                      {hasInfo && <StatusBadge type="Info" />}
                      {!needsReview && !hasInfo && "No flags"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}