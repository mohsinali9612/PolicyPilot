// Date-only strings are formatted in UTC so they never shift a day with the viewer's timezone.
export function formatDate(iso: string | null): string {
  if (!iso) return "Not provided";
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", ...(iso.length === 10 && { timeZone: "UTC" }) }).format(date);
}

export function formatMoney(amount: number, currency: string | null): string {
  try {
    if (currency) return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
  } catch { /* unknown currency code */ }
  return `${amount.toFixed(2)}${currency ? ` ${currency}` : ""}`;
}

export const today = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
