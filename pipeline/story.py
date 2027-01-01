"""Build a year-by-year business story from the cleaned financial data.

The story says WHAT the filed figures show. It never says WHY.
"""
import json

from checks.anomalies import find_anomalies
from checks.missing import find_missing, year_label
from clean import OUTPUT_DIR, clean
from load import PROJECT_DIR, load_filings

WEB_DATA_DIR = PROJECT_DIR / "web" / "src" / "data"


def money(lakhs):
    """Readable amount: lakh below 1 crore, otherwise crore."""
    value = abs(lakhs)
    if value >= 100:
        return f"₹{value / 100:.2f} crore"
    return f"₹{value:.2f} lakh"


def percent_change(old, new):
    if old <= 0:
        return None
    return round((new - old) / old * 100, 1)


def missing_chapter(year):
    return {"financial_year": year, "type": "missing", "tags": ["missing"],
            "headline": "No accounts in the dataset",
            "text": f"Accounts for {year} were not found. No figure is estimated.",
            "filing_id": None, "revenue_lakhs": None, "profit_lakhs": None,
            "revenue_change_pct": None, "flags": []}


def year_chapter(row, previous, flags, suspects):
    """Describe one year that has accounts. previous is None after a gap."""
    year = row["financial_year"]
    revenue = float(row["revenue_lakhs"])
    profit = float(row["profit_lakhs"])
    loss = profit < 0
    tags = ["loss" if loss else "profit"]
    sentences = [f"Revenue was {money(revenue)} with a "
                 f"{'loss' if loss else 'profit'} of {money(profit)}."]

    # No percentage into or out of a year with a possible unit error
    change = None
    if previous and year not in suspects and previous["financial_year"] not in suspects:
        change = percent_change(float(previous["revenue_lakhs"]), revenue)

    direction = None
    if change is not None and change != 0:
        direction = "growth" if change > 0 else "decline"
        tags.append(direction)
        word = "rose" if change > 0 else "fell"
        sentences.append(f"Revenue {word} {abs(change)}% from the year before.")

    if flags:
        tags.append("unusual")
        sentences.append("This year is flagged for review.")

    result = "Loss" if loss else "Profit"
    if year in suspects:
        kind, headline = "check", "Please check this figure"
        sentences.append("The filed value may use a different unit. "
                         "It is shown as filed.")
    else:
        kind = "loss" if loss else (direction or "profit")
        if direction:
            headline = f"{result} with revenue {direction}"
        else:
            headline = f"{result} recorded"
            if previous is None:
                sentences.append("There is no earlier year next to it to compare.")
            elif previous["financial_year"] in suspects:
                sentences.append("It is not compared with the year before, "
                                 "which needs checking.")

    return {"financial_year": year, "type": kind, "tags": tags,
            "headline": headline, "text": " ".join(sentences),
            "filing_id": row["id"], "revenue_lakhs": revenue,
            "profit_lakhs": profit, "revenue_change_pct": change,
            "flags": flags}


def build_story(company, filings_clean, financials):
    anomalies = find_anomalies(financials)
    missing = find_missing(filings_clean)
    suspects = set(anomalies.loc[anomalies["check"] == "possible_unit_error",
                                 "financial_year"])

    rows = {row["financial_year"]: row for row in financials.to_dict("records")}
    missing_accounts = missing.loc[missing["detail"].str.startswith("Accounts"),
                                   "financial_year"]
    all_years = sorted(set(rows) | set(missing_accounts))
    if not all_years:
        return {"company": company, "currency_unit": "lakhs", "timeline": []}

    timeline = []
    previous = None
    for start in range(int(all_years[0][:4]), int(all_years[-1][:4]) + 1):
        year = year_label(start)
        if year not in rows:
            timeline.append(missing_chapter(year))
            previous = None  # never compare across a gap
            continue
        flags = anomalies.loc[anomalies["financial_year"] == year,
                              ["check", "detail", "severity"]].to_dict("records")
        timeline.append(year_chapter(rows[year], previous, flags, suspects))
        previous = rows[year]

    summary = {
        "years_covered": len(timeline),
        "years_with_accounts": len(rows),
        "loss_years": [c["financial_year"] for c in timeline if "loss" in c["tags"]],
        "missing_years": [c["financial_year"] for c in timeline if c["type"] == "missing"],
        "years_to_review": [c["financial_year"] for c in timeline if c["flags"]],
    }
    return {"company": company, "data_note": "Made-up data",
            "currency_unit": "lakhs", "summary": summary, "timeline": timeline}


def save_story(story):
    folders = [OUTPUT_DIR]
    # Copy to React only after the Vite project has been created
    if WEB_DATA_DIR.parent.exists():
        folders.append(WEB_DATA_DIR)
    for folder in folders:
        folder.mkdir(parents=True, exist_ok=True)
        with open(folder / "story.json", "w", encoding="utf-8") as file:
            json.dump(story, file, indent=2, ensure_ascii=False, allow_nan=False)
        print(f"Saved: {folder / 'story.json'}")


if __name__ == "__main__":
    company, raw = load_filings()
    filings_clean, financials, _ = clean(raw)
    story = build_story(company, filings_clean, financials)

    for chapter in story["timeline"]:
        print(f"{chapter['financial_year']}  {chapter['type']:<8} {chapter['headline']}")
    save_story(story)
