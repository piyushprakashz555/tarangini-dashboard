import {
  ResponsiveContainer, BarChart, Bar, Rectangle,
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
          <p>Reported revenue: {money(year.revenue_lakhs)}</p>
          <p className="text-slate-500">Filing {year.filing_id}</p>
          {year.type === "check" && (
            <p className="text-amber-700">Possible unit error. Check the filing.</p>
          )}
        </>
      )}
    </div>
  );
}

// Draws one bar; the suspected value gets stripes
function RevenueBar(props) {
  const fill = props.payload.type === "check" ? "url(#stripes)" : "#4f46e5";
  return <Rectangle {...props} fill={fill} />;
}

export default function RevenueChart({ story }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="font-semibold">Revenue by year (₹ crore)</h3>

      <div className="mt-3 h-64 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={story} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <defs>
              <pattern id="stripes" width="6" height="6"
                patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#fde68a" />
                <rect width="3" height="6" fill="#d97706" />
              </pattern>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="financial_year" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(value) => value / 100} />
            <Tooltip content={<ChartTooltip />} />
            <Bar
              dataKey="revenue_lakhs"
              shape={RevenueBar}
              minPointSize={(value) => (value ? 4 : 0)}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        Striped amber: needs review. Empty 2020-21: no accounts in the dataset.
        Very small bars are drawn slightly taller so they stay visible.
      </p>
    </div>
  );
}