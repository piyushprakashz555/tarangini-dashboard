"""Flag dates that are in an unexpected order."""
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))

import pandas as pd

import config
from clean import clean
from load import load_filings

COLUMNS = ["id", "financial_year", "check", "detail", "severity"]


def find_date_issues(filings):
    issues = []

    def add(filing_id, year, check, detail, severity):
        issues.append({"id": filing_id, "financial_year": year,
                       "check": check, "detail": detail, "severity": severity})

    # 1. Events in the wrong order (same lender and amount)
    for first_form, later_form in config.EVENT_ORDER:
        firsts = filings[filings["form"] == first_form]
        for _, later in filings[filings["form"] == later_form].iterrows():
            same = firsts[(firsts["lender"] == later["lender"]) &
                          (firsts["amount_inr"] == later["amount_inr"])]
            if not same.empty and (same["filed"] > later["filed"]).all():
                first = same.iloc[0]
                add(f"{later['id']}, {first['id']}", "", "event_order",
                    f"'{later_form}' ({later['filed']}) is dated before "
                    f"'{first_form}' ({first['filed']})", config.HIGH)

    # 2. Accounts filing dates
    for _, row in filings[filings["form"] == "Accounts"].iterrows():
        filed = pd.to_datetime(row["filed"], format="%Y-%m-%d", errors="coerce")
        if pd.isna(filed):
            continue  # validate.py already reports unreadable dates

        end_year = int(row["financial_year"][:4]) + 1
        year_end = (pd.Timestamp(end_year, config.YEAR_END_MONTH, 1)
                    + pd.offsets.MonthEnd(0))

        if filed <= year_end:
            add(row["id"], row["financial_year"], "filed_too_early",
                f"Filed {row['filed']}, before the year ended", config.HIGH)
        elif filed.month not in config.USUAL_FILING_MONTHS:
            add(row["id"], row["financial_year"], "unusual_filing_month",
                f"Filed {row['filed']}, outside the usual months", config.INFO)

    return pd.DataFrame(issues, columns=COLUMNS)


if __name__ == "__main__":
    filings_clean, _, _ = clean(load_filings()[1])
    result = find_date_issues(filings_clean)
    print(f"Date flags: {len(result)}")
    print(result.to_string(index=False))
