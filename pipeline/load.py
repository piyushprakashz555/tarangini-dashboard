"""Step 1: read the raw JSON file into a pandas table. Nothing is changed."""
import json
from pathlib import Path

import pandas as pd

# This file is in pipeline/, so the project folder is one level up
PROJECT_DIR = Path(__file__).resolve().parent.parent
RAW_FILE = PROJECT_DIR / "data" / "raw" / "filings.json"


def load_filings(path=RAW_FILE):
    """Return (company_name, table_of_filings)."""
    path = Path(path)
    if not path.exists():
        raise FileNotFoundError(f"File not found: {path}")

    with open(path, encoding="utf-8") as file:
        data = json.load(file)

    if "filings" not in data or not data["filings"]:
        raise ValueError("The JSON file has no 'filings' records")

    table = pd.DataFrame(data["filings"])
    return data.get("company", "Unknown company"), table


if __name__ == "__main__":
    company, filings = load_filings()
    print(f"Company: {company}")
    print(f"Records loaded: {len(filings)}")
    print(filings[["id", "form", "filed", "financial_year"]].to_string(index=False))