"""Combine all results into one dashboard.json file for React."""
import json

import pandas as pd

from checks.anomalies import find_anomalies
from checks.chronology import find_date_issues
from checks.missing import find_missing, year_label
from clean import OUTPUT_DIR, clean
from load import PROJECT_DIR, load_filings
from story import build_story

WEB_SRC = PROJECT_DIR / "web" / "src"


def records(table):
    """Table -> list of dictionaries. Empty cells become null in JSON."""
    return json.loads(table.to_json(orient="records", force_ascii=False))


def completeness_grid(filings, missing):
    """One row per year: was each yearly form found?"""
    years = set(filings["financial_year"].dropna()) | set(missing["financial_year"])
    if not years:
        return []
    grid = []
    for start in range(int(min(years)[:4]), int(max(years)[:4]) + 1):
        year = year_label(start)
        in_year = filings[filings["financial_year"] == year]
        forms = set(in_year["form"])
        grid.append({"financial_year": year,
                     "accounts": "Accounts" in forms,
                     "annual_return": "Annual return" in forms})
    return grid


def build_dashboard(company, raw):
    filings, financials, issue_log = clean(raw)
    story = build_story(company, filings, financials)
    missing = find_missing(filings)
    anomalies = pd.concat([find_anomalies(financials), find_date_issues(filings)],
                          ignore_index=True)

    latest = records(financials.tail(1))
    counts = issue_log["type"].value_counts()

    return {
        "company": company,
        "data_note": "Made-up data",
        "currency_unit": "lakhs",
        "kpis": {
            "latest": latest[0] if latest else None,
            "raw_records": len(raw),
            "clean_records": len(filings),
            "missing_filings": len(missing),
            "review_flags": len(anomalies),
            "duplicates_removed": int(counts.get("duplicate", 0)),
            "revisions": int(counts.get("revision", 0)),
        },
        "story": story["timeline"],
        "story_summary": story.get("summary"),
        "financials": records(financials),
        "filings": records(filings),
        "completeness": completeness_grid(filings, missing),
        "missing_entries": records(missing),
        "anomalies": records(anomalies),
        "processing_log": records(issue_log),
    }, (filings, financials, issue_log)


def save(dashboard, tables):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    names = ["filings_clean.csv", "financials.csv", "issue_log.csv"]
    for name, table in zip(names, tables):
        table.to_csv(OUTPUT_DIR / name, index=False)

    folders = [OUTPUT_DIR]
    if WEB_SRC.exists():
        folders.append(WEB_SRC / "data")
    else:
        print("web/src not found, so nothing was copied to React")

    for folder in folders:
        folder.mkdir(parents=True, exist_ok=True)
        with open(folder / "dashboard.json", "w", encoding="utf-8") as file:
            json.dump(dashboard, file, indent=2, ensure_ascii=False, allow_nan=False)
        print(f"Saved: {folder / 'dashboard.json'}")


if __name__ == "__main__":
    company, raw = load_filings()
    dashboard, tables = build_dashboard(company, raw)
    save(dashboard, tables)
    for name, value in dashboard["kpis"].items():
        if name != "latest":
            print(f"  {name}: {value}")
