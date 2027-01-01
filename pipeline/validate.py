"""Step 2: check the raw records and list problems. Nothing is changed."""
from datetime import datetime

import pandas as pd

from load import load_filings

# Fields each form type must have
REQUIRED_FIELDS = {
    "Incorporation": ["directors", "capital_inr"],
    "Accounts": ["financial_year", "unit", "revenue", "profit"],
    "Annual return": ["financial_year", "shareholders"],
    "Share allotment": ["shares", "raised_inr"],
    "Loan registered": ["lender", "amount_inr"],
    "Loan repaid": ["lender", "amount_inr"],
    "Director joined": ["name"],
    "Director left": ["name"],
}
NUMBER_FIELDS = ["capital_inr", "revenue", "profit", "shareholders",
                 "shares", "raised_inr", "amount_inr"]
ALLOWED_UNITS = ["rupees", "lakhs", "crores"]
STANDARD_DATE = "%Y-%m-%d"
OTHER_DATES = ["%d/%m/%Y"]


def parse_date(text):
    """Return (date, is_standard_format). The date is None if unreadable."""
    for date_format in [STANDARD_DATE] + OTHER_DATES:
        try:
            date = datetime.strptime(str(text), date_format)
            return date, date_format == STANDARD_DATE
        except ValueError:
            continue
    return None, False


def is_empty(value):
    if isinstance(value, list):
        return len(value) == 0
    return pd.isna(value) or value == ""


def validate(filings):
    """Return a table with one row for each problem found."""
    issues = []

    def add(row_number, filing_id, check, detail, severity):
        issues.append({"row": row_number, "id": filing_id, "check": check,
                       "detail": detail, "severity": severity})

    for number, row in enumerate(filings.to_dict("records"), start=1):
        filing_id = row.get("id")
        form = row.get("form")

        if is_empty(filing_id):
            add(number, filing_id, "missing_field", "id is empty", "High")

        if form not in REQUIRED_FIELDS:
            add(number, filing_id, "unknown_form", f"form = {form}", "High")
            continue

        for field in REQUIRED_FIELDS[form]:
            if is_empty(row.get(field)):
                add(number, filing_id, "missing_field", f"{field} is empty", "High")

        date, is_standard = parse_date(row.get("filed"))
        if date is None:
            add(number, filing_id, "bad_date", f"filed = {row.get('filed')}", "High")
        elif not is_standard:
            add(number, filing_id, "date_format", f"filed = {row.get('filed')}", "Low")

        for field in NUMBER_FIELDS:
            value = row.get(field)
            if not is_empty(value) and not pd.api.types.is_number(value):
                add(number, filing_id, "not_a_number", f"{field} = {value}", "High")

        unit = row.get("unit")
        if form == "Accounts" and not is_empty(unit) and unit not in ALLOWED_UNITS:
            add(number, filing_id, "unknown_unit", f"unit = {unit}", "High")

    # The same filing ID used more than once
    repeated = filings[filings["id"].duplicated(keep=False)]
    for filing_id, group in repeated.groupby("id"):
        rows = ", ".join(str(i + 1) for i in group.index)
        add(group.index[0] + 1, filing_id, "duplicate_id",
            f"found in rows {rows}", "Medium")

    columns = ["row", "id", "check", "detail", "severity"]
    return pd.DataFrame(issues, columns=columns)


if __name__ == "__main__":
    company, filings = load_filings()
    result = validate(filings)
    print(f"Validation report: {company}")
    print(f"Problems found: {len(result)}")
    if not result.empty:
        print(result.to_string(index=False))