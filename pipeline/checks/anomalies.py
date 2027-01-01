"""Flag unusual financial values for review. No value is changed."""
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))

import pandas as pd

import config
from clean import clean
from load import load_filings

COLUMNS = ["id", "financial_year", "check", "detail", "severity"]


def close_to(value, other):
    """True if two positive numbers are within the allowed range."""
    limit = config.UNIT_NEIGHBOUR_RANGE
    return other > 0 and 1 / limit <= value / other <= limit


def find_anomalies(financials):
    rows = financials.sort_values("financial_year").to_dict("records")
    issues = []

    def add(row, check, detail, severity):
        issues.append({"id": row["id"], "financial_year": row["financial_year"],
                       "check": check, "detail": detail, "severity": severity})

    def start_year(row):
        return int(row["financial_year"][:4])

    for i in range(1, len(rows)):
        previous, current = rows[i - 1], rows[i]
        # Only compare years that are next to each other
        if start_year(current) - start_year(previous) != 1:
            continue

        old, new = previous["revenue_lakhs"], current["revenue_lakhs"]
        if old > 0 and new > 0:
            times = max(new / old, old / new)
            if times >= config.JUMP_FACTOR:
                direction = "up" if new > old else "down"
                add(current, "revenue_jump",
                    f"Revenue {direction} {times:.1f} times: {old} to {new} lakhs",
                    config.REVIEW)

        if previous["profit_lakhs"] > 0 and current["profit_lakhs"] < 0:
            add(current, "profit_to_loss",
                f"Profit {previous['profit_lakhs']} to {current['profit_lakhs']} lakhs",
                config.REVIEW)

        # Possible unit error needs a year on both sides
        if i + 1 < len(rows) and start_year(rows[i + 1]) - start_year(current) == 1:
            following = rows[i + 1]["revenue_lakhs"]
            scaled = new * config.UNIT_MULTIPLIER
            if close_to(scaled, old) and close_to(scaled, following):
                add(current, "possible_unit_error",
                    f"Filed as {new} lakhs; {scaled:.2f} would fit nearby years. "
                    "Check the original filing",
                    config.HIGH)

    return pd.DataFrame(issues, columns=COLUMNS)


if __name__ == "__main__":
    _, financials, _ = clean(load_filings()[1])
    result = find_anomalies(financials)
    print(f"Anomaly flags: {len(result)}")
    print(result.to_string(index=False))
