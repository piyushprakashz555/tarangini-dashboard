"""Find financial years that have no filing in the dataset."""
import sys
from pathlib import Path

# Lets Python find config.py and the other files in pipeline/
sys.path.append(str(Path(__file__).resolve().parent.parent))

import pandas as pd

import config
from clean import clean
from load import load_filings

COLUMNS = ["id", "financial_year", "check", "detail", "severity"]


def year_label(start):
    """2020 -> '2020-21'"""
    return f"{start}-{(start + 1) % 100:02d}"


def find_missing(filings):
    yearly = filings[filings["form"].isin(config.YEARLY_FORMS)]
    years = yearly["financial_year"].dropna()
    first = int(min(years)[:4])

    accounts = filings.loc[filings["form"] == "Accounts", "financial_year"].dropna()
    last = int((config.LAST_EXPECTED_YEAR or max(accounts))[:4])

    issues = []
    for start in range(first, last + 1):
        year = year_label(start)
        for form in config.YEARLY_FORMS:
            found = ((yearly["form"] == form) &
                     (yearly["financial_year"] == year)).any()
            if not found:
                issues.append({"id": "", "financial_year": year,
                               "check": "missing_filing",
                               "detail": f"{form} not found in dataset",
                               "severity": config.REVIEW})
    return pd.DataFrame(issues, columns=COLUMNS)


if __name__ == "__main__":
    filings_clean, _, _ = clean(load_filings()[1])
    result = find_missing(filings_clean)
    print(f"Missing filings: {len(result)}")
    print(result.to_string(index=False))
