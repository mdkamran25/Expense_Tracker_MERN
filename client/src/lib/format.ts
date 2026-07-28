export function formatCurrency(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

// Strips an amount input down to plain digits + a single decimal point (max 2 places).
export function cleanAmountInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const dotIndex = cleaned.indexOf(".");
  if (dotIndex === -1) return cleaned;
  const intPart = cleaned.slice(0, dotIndex);
  const decPart = cleaned.slice(dotIndex + 1).replace(/\./g, "").slice(0, 2);
  return `${intPart}.${decPart}`;
}

// Renders a cleanAmountInput() value with Indian comma grouping, for display while typing.
export function formatAmountInput(value: string): string {
  if (!value) return "";
  const [intPart, decPart] = value.split(".");
  const formattedInt = intPart ? Number(intPart).toLocaleString("en-IN") : "0";
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function currentMonth(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(month: string): string {
  const [year, monthNum] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNum - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
