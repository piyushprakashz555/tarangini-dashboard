// Red = reported loss, amber = concern, dashed grey = missing
const BADGES = {
  profit: ["Profit", "bg-slate-100 text-slate-700 border-slate-200"],
  growth: ["Revenue growth", "bg-emerald-50 text-emerald-800 border-emerald-200"],
  decline: ["Revenue decline", "bg-slate-100 text-slate-700 border-slate-200"],
  loss: ["Loss", "bg-red-50 text-red-700 border-red-200"],
  missing: ["Missing", "bg-white text-slate-500 border-slate-400 border-dashed"],
  unusual: ["Needs review", "bg-amber-50 text-amber-900 border-amber-300"],
  check: ["Check this figure", "bg-amber-100 text-amber-900 border-amber-400"],
  Review: ["Review", "bg-amber-50 text-amber-900 border-amber-300"],
  "High priority review": ["High priority", "bg-amber-200 text-amber-950 border-amber-500"],
  Info: ["Info", "bg-sky-50 text-sky-800 border-sky-200"],
};

export default function StatusBadge({ type }) {
  const [label, style] = BADGES[type] || [type, BADGES.profit[1]];

  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {label}
    </span>
  );
}