import { z } from "zod";

export const MAX_ENTRIES = 50;
export const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
export const KEY = "policypilot.activity.v1";
const DEDUPE_MS = 5 * 60 * 1000;

const entrySchema = z.object({
  id: z.string(),
  type: z.enum(["policy_research", "return_check", "price_check"]),
  at: z.iso.datetime(),
  retailerId: z.string().regex(/^[a-z0-9_]{1,80}$/),
  retailerName: z.string().max(200),
  outcome: z.enum(["identified", "not_identified", "insufficient_information", "inconclusive"]).optional(),
});
export type Entry = z.infer<typeof entrySchema>;

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const defaultStore = (): Store => window.localStorage;

/** Newest first; malformed and expired rows are dropped. `available: false` when storage is blocked. */
export function loadActivity(store?: Store, now = Date.now()): { entries: Entry[]; available: boolean } {
  let raw: string | null;
  try {
    store ??= defaultStore();
    raw = store.getItem(KEY);
  } catch {
    return { entries: [], available: false };
  }
  let rows: unknown = [];
  try {
    rows = JSON.parse(raw ?? "[]");
  } catch { /* corrupted: start over */ }
  const entries = (Array.isArray(rows) ? rows : [])
    .flatMap((row) => {
      const parsed = entrySchema.safeParse(row);
      return parsed.success && now - Date.parse(parsed.data.at) < MAX_AGE_MS ? [parsed.data] : [];
    })
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, MAX_ENTRIES);
  if (raw !== null && JSON.stringify(entries) !== raw) {
    try {
      store.setItem(KEY, JSON.stringify(entries));
    } catch { /* expiry is re-applied on every read anyway */ }
  }
  return { entries, available: true };
}

export function recordActivity(entry: Omit<Entry, "id" | "at">, store?: Store, now = Date.now()): boolean {
  const { entries, available } = loadActivity(store, now);
  if (!available) return false;
  const duplicate = entry.type === "policy_research" && entries.some(
    (e) => e.type === entry.type && e.retailerId === entry.retailerId && now - Date.parse(e.at) < DEDUPE_MS);
  if (duplicate) return true;
  const row: Entry = { ...entry, id: `${now}-${Math.random().toString(36).slice(2, 8)}`, at: new Date(now).toISOString() };
  try {
    (store ?? defaultStore()).setItem(KEY, JSON.stringify([row, ...entries].slice(0, MAX_ENTRIES)));
    return true;
  } catch {
    return false;
  }
}

export function clearActivity(store?: Store): boolean {
  try {
    (store ?? defaultStore()).removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}

export const TYPE_LABEL: Record<Entry["type"], string> = {
  policy_research: "Policy research",
  return_check: "Return check",
  price_check: "Price check",
};

export function outcomeLabel(e: Entry): string {
  if (e.type === "policy_research") return "Policy information viewed";
  const price = e.type === "price_check";
  switch (e.outcome) {
    case "identified": return price ? "Opportunity identified" : "Within return window";
    case "not_identified": return price ? "No opportunity identified" : "Not within return window";
    case "insufficient_information": return "More information needed";
    case "inconclusive": return "Inconclusive";
    default: return "Outcome not available";
  }
}

export function rerunPath(e: Entry): string {
  if (e.type === "policy_research") return `/retailers/${e.retailerId}`;
  return `${e.type === "return_check" ? "/eligibility" : "/price-adjustment"}?retailer=${e.retailerId}`;
}
