// Amounts arrive in lakhs. 100 lakhs = 1 crore.
export function money(lakhs) {
  if (lakhs === null || lakhs === undefined) return "Not available";
  const sign = lakhs < 0 ? "-" : "";
  const value = Math.abs(lakhs);
  if (value >= 100) return `${sign}₹${(value / 100).toFixed(2)} crore`;
  return `${sign}₹${value.toFixed(2)} lakh`;
}

export function percent(value) {
  if (value === null || value === undefined) return "Not compared";
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
}

// "2019-06-30" -> "30 Jun 2019"
export function formatDate(text) {
  if (!text) return "Not available";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const [year, month, day] = text.split("-");
  if (!months[month - 1]) return text; // show unreadable dates as they are
  return `${Number(day)} ${months[month - 1]} ${year}`;
}

// Plain-English names and explanations for the flags
export const CHECKS = {
  missing_filing: ["Missing filing", "Not found in this dataset. This does not prove it was never filed."],
  revenue_jump: ["Large revenue change", "Revenue moved sharply. Compare it with the original filing."],
  profit_to_loss: ["Profit to loss", "A reported profit was followed by a reported loss."],
  possible_unit_error: ["Possible unit error", "The value may be in a different unit. It has not been changed."],
  event_order: ["Date order", "A later event is dated before the earlier one."],
  filed_too_early: ["Early filing date", "Accounts are dated before the financial year ended."],
  unusual_filing_month: ["Unusual filing month", "Filed outside the usual months. For information only."],
};

export function checkInfo(check) {
  return CHECKS[check] || [check.replaceAll("_", " "), "Please review this item."];
}