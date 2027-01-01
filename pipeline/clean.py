"""Step 3: standardise dates, remove duplicates, handle revisions, convert units."""
import pandas as pd

from load import PROJECT_DIR, load_filings
from validate import parse_date, validate

OUTPUT_DIR = PROJECT_DIR / "data" / "processed"

# Multiply by this number to convert a value into lakhs
TO_LAKHS = {"rupees": 1 / 100000, "lakhs": 1, "crores": 100}


def standardise(filings):
    """Same date format, no extra spaces, lists written as text."""
    table = filings.copy()  # the raw table is never changed

    def tidy(value):
        if isinstance(value, str):
            return value.strip()
        if isinstance(value, list):
            return "; ".join(value)
        return value

    for column in table.columns:
        table[column] = table[column].map(tidy)

    def to_iso(text):
        date, _ = parse_date(text)
        return date.strftime("%Y-%m-%d") if date else text

    table["filed"] = table["filed"].map(to_iso)
    return table


def remove_duplicates(table, log):
    """Drop exact copies. Same ID with different values is held for review."""
    copies = table.duplicated(keep="first")
    for filing_id in table.loc[copies, "id"]:
        log.append((filing_id, "duplicate", "Extra copy removed"))

    table = table[~copies].copy()
    table["status"] = "current"

    conflicts = table["id"].duplicated(keep=False)
    table.loc[conflicts, "status"] = "needs_review"
    for filing_id in table.loc[conflicts, "id"].unique():
        log.append((filing_id, "conflict",
                    "Same ID, different values. Held for review"))
    return table


def apply_revisions(table, log):
    """For each year, keep the accounts that were filed last."""
    accounts = table[(table["form"] == "Accounts") & (table["status"] == "current")]

    for year, group in accounts.groupby("financial_year"):
        if len(group) == 1:
            continue
        group = group.sort_values(["filed", "id"])
        latest = group.iloc[-1]

        # Only trust the replacement if the latest filing says it is a revision
        if latest.get("note") != "Revised":
            table.loc[group.index, "status"] = "needs_review"
            for filing_id in group["id"]:
                log.append((filing_id, "conflict",
                            f"Several accounts for {year}, latest not marked Revised"))
            continue

        for index, old in group.iloc[:-1].iterrows():
            table.loc[index, "status"] = "superseded"
            log.append((old["id"], "revision", f"Replaced by {latest['id']} for {year}"))
    return table


def normalise_units(table, log):
    """Add revenue and profit in lakhs. Original values stay as they are."""
    factor = table["unit"].map(TO_LAKHS)
    for field in ["revenue", "profit"]:
        values = pd.to_numeric(table[field], errors="coerce")
        table[f"{field}_lakhs"] = (values * factor).round(5)

    converted = table[table["unit"].isin(["rupees", "crores"])]
    for _, row in converted.iterrows():
        log.append((row["id"], "unit", f"Converted from {row['unit']} to lakhs"))
    return table


def make_financials(table):
    """One row per financial year, using current accounts only."""
    current = table[(table["form"] == "Accounts") & (table["status"] == "current")]
    columns = ["financial_year", "id", "filed", "unit", "revenue", "profit",
               "revenue_lakhs", "profit_lakhs"]
    return current[columns].sort_values("financial_year")


def clean(filings):
    """Run every step. Return (clean_filings, financials, issue_log)."""
    log = []
    for _, issue in validate(filings).iterrows():
        # The duplicate is logged by remove_duplicates
        if issue["check"] != "duplicate_id":
            log.append((issue["id"], issue["check"], issue["detail"]))

    table = standardise(filings)
    table = remove_duplicates(table, log)
    table = apply_revisions(table, log)
    table = normalise_units(table, log)
    table = table.sort_values(["filed", "id"]).reset_index(drop=True)

    financials = make_financials(table)
    issue_log = pd.DataFrame(log, columns=["id", "type", "action_or_detail"])
    # convert_dtypes keeps whole numbers from showing as 100000.0
    return table.convert_dtypes(), financials, issue_log


if __name__ == "__main__":
    company, raw = load_filings()
    filings_clean, financials, issue_log = clean(raw)

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    filings_clean.to_csv(OUTPUT_DIR / "filings_clean.csv", index=False)
    financials.to_csv(OUTPUT_DIR / "financials.csv", index=False)
    issue_log.to_csv(OUTPUT_DIR / "issue_log.csv", index=False)

    print(f"Raw records: {len(raw)}, clean records: {len(filings_clean)}")
    print("\nFinancials:")
    print(financials.to_string(index=False))
    print("\nIssue log:")
    print(issue_log.to_string(index=False))
    print(f"\nFiles saved in {OUTPUT_DIR}")