"""Settings for the data quality checks. Change rules here, not in the checks."""

# --- Missing data ---
# These forms are expected once for every financial year
YEARLY_FORMS = ["Accounts", "Annual return"]

# None = stop at the latest accounts year in the file.
# Set to "2025-26" to also check for that year.
LAST_EXPECTED_YEAR = None

# --- Financial anomalies ---
# Flag revenue that becomes this many times bigger or smaller in a year
JUMP_FACTOR = 5

# Possible wrong unit: the value is flagged if, multiplied by 100 (lakhs to
# crores), it is within this many times of BOTH the year before and after
UNIT_MULTIPLIER = 100
UNIT_NEIGHBOUR_RANGE = 2

# --- Chronological checks ---
# Accounts are usually filed in these months in this dataset
USUAL_FILING_MONTHS = [10, 11, 12]

# (first event, later event): the later one should not be dated earlier
EVENT_ORDER = [("Loan registered", "Loan repaid")]

# Month in which the financial year ends (assumed: March)
YEAR_END_MONTH = 3

# --- Wording ---
# "Review" means please check. It does not mean the value is wrong.
REVIEW = "Review"
HIGH = "High priority review"
INFO = "Info"


if __name__ == "__main__":
    print("Settings loaded:")
    for name, value in list(globals().items()):
        if name.isupper():
            print(f"  {name} = {value}")
