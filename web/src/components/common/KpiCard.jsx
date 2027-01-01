const STYLES = {
  reported: {
    box: "border-slate-200 bg-white",
    tag: "bg-slate-100 text-slate-600",
    label: "Reported",
  },
  concern: {
    box: "border-amber-300 bg-amber-50",
    tag: "bg-amber-200 text-amber-900",
    label: "Needs review",
  },
};

export default function KpiCard({ title, value, note, type = "reported" }) {
  const style = STYLES[type];
  const isLoss = String(value).startsWith("-₹");

  return (
    <div className={`rounded-xl border p-4 ${style.box}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-slate-500">{title}</p>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${style.tag}`}>
          {style.label}
        </span>
      </div>
      <p className={`mt-2 text-2xl font-semibold ${isLoss ? "text-red-600" : ""}`}>
        {value}
      </p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  );
}