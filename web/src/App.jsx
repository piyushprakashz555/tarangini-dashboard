import Story from "./pages/Story";
import DataQuality from "./pages/DataQuality";
import Financials from "./pages/Financials";
import Timeline from "./pages/Timeline";
import { useState } from "react";
import data from "./data/dashboard.json";

// Each placeholder will be replaced by a real page
const PAGES = {
  Story: `${data.story.length} years in the story`,
  Financials: `${data.financials.length} years of accounts`,
  Timeline: `${data.filings.length} filings`,
  "Data quality": `${data.anomalies.length} review flags, ${data.missing_entries.length} missing filings`,
};

export default function App() {
  const [page, setPage] = useState("Story");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 pt-5">
          <h1 className="text-xl font-semibold sm:text-2xl">{data.company}</h1>
          <p className="text-sm text-slate-500">
            {data.data_note} · Amounts from Indian filings, in ₹
          </p>

          <nav className="mt-4 flex gap-1 overflow-x-auto">
            {Object.keys(PAGES).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setPage(name)}
                className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium ${
                  page === name
                    ? "border-indigo-600 text-indigo-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {name}
              </button>
            ))}
          </nav>
        </div>
      </header>

  <main className="mx-auto max-w-6xl px-4 py-6">
  {page === "Story" && <Story data={data} />}

  {page === "Financials" && <Financials data={data} />}

  {page === "Timeline" && <Timeline data={data} />}

  {page === "Data quality" && <DataQuality data={data} />}
</main>
    </div>
  );
}