import { useState } from "react";
import StatusBadge from "../components/common/StatusBadge";
import { money, formatDate, checkInfo } from "../utils/format";

const rupees = (value) => `₹${value.toLocaleString("en-IN")}`;

// One sentence of reported facts for each form type
function describe(f) {
  switch (f.form) {
    case "Incorporation":
      return `Directors: ${f.directors}. Capital: ${rupees(f.capital_inr)}.`;
    case "Accounts":
      return `${f.financial_year}: revenue ${money(f.revenue_lakhs)}, profit ${money(f.profit_lakhs)}.`;
    case "Annual return":
      return `${f.financial_year}: ${f.shareholders} shareholders.`;
    case "Share allotment":
      return `${f.shares.toLocaleString("en-IN")} shares, ${rupees(f.raised_inr)} raised.`;
    case "Loan registered":
    case "Loan repaid":
      return `${f.lender}, ${rupees(f.amount_inr)}.`;
    case "Director joined":
    case "Director left":
      return `${f.name}.`;
    default:
      return "See the filing.";
  }
}

export default function Timeline({ data }) {
  const [form, setForm] = useState("All");
  const forms = ["All", ...new Set(data.filings.map((f) => f.form))];
  const shown = data.filings.filter((f) => form === "All" || f.form === form);

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold">Company timeline</h2>
        <label className="text-sm text-slate-600">
          Form type{" "}
          <select
            value={form}
            onChange={(event) => setForm(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1"
          >
            {forms.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        {shown.length} of {data.filings.length} filings, ordered by filing date.
        The filing date may differ from the date of the event.
      </p>

      <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4">
        {shown.map((f, index) => {
          // The loan flag holds two IDs, such as "S1190, S1102"
          const concerns = data.anomalies.filter((a) => a.id.split(", ").includes(f.id));
          const old = f.status === "superseded";

          return (
            <li key={`${f.id}-${index}`} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">
                Filed {formatDate(f.filed)} · {f.id}
              </p>
              <h3 className="font-semibold">{f.form}</h3>
              <p className={`mt-1 text-sm ${old ? "text-slate-400 line-through" : "text-slate-700"}`}>
                {describe(f)}
              </p>
              {old && (
                <p className="text-xs text-slate-500">Replaced by a later revised filing.</p>
              )}
              {f.status === "needs_review" && (
                <p className="text-xs text-amber-800">Conflicting records. Held for review.</p>
              )}

              {concerns.length > 0 && (
                <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3">
                  <p className="text-xs font-semibold text-amber-900">Possible concerns</p>
                  <ul className="mt-1 space-y-2 text-sm text-amber-950">
                    {concerns.map((c) => (
                      <li key={c.check}>
                        <StatusBadge type={c.severity} />{" "}
                        <strong>{checkInfo(c.check)[0]}:</strong> {c.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}