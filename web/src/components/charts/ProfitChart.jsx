import {
  ResponsiveContainer, BarChart, Bar, Rectangle, ReferenceLine,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";
import { money } from "../../utils/format";

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const year = payload[0].payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 shadow">
      <p className="font-semibold">{label}</p>
      {year.type === "missing" ? (
        <p className="text-slate-500">No accounts in the dataset</p>
      ) : (
        <>
          <p>
            Reported {year.profit_lakhs < 0 ? "loss" : "profit"}:{" "}
            {money(year.profit_lakhs)}
          </p>
          <p className="text-slate-500">Filing {year.filing_id}</p>
          {year.type === "check" && (
            <p className="text-amber-700">Possible unit error. Check the filing.</p>
          )}
        </>
      )}
    </div>
  );
}

function ProfitBar(props) {
  const year = props.payload;
  let fill = "#0f766e"; // profit
  if (year.profit_lakhs < 0) fill = "#dc2626"; // loss
  if (year.type === "check") fill = "url(#profitStripes)";
  return <Rectangle {...props} fill={fill} />;
}

export default function ProfitChart({ story }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="font-semibold">Profit and loss by year (₹ lakh)</h3>

      <div className="mt-3 h-64 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={story} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <defs>
              <pattern id="profitStripes" width="6" height="6"
                patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#fde68a" />
                <rect width="3" height="6" fill="#d97706" />
              </pattern>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="financial_year" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <ReferenceLine y={0} stroke="#475569" />
            <Tooltip content={<ChartTooltip />} />
            <Bar
              dataKey="profit_lakhs"
              shape={ProfitBar}
              minPointSize={(value) => (value ? 3 : 0)}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        Green: reported profit. Red: reported loss. Striped amber: needs review.
        Empty 2020-21: no accounts in the dataset.
      </p>
    </div>
  );
}