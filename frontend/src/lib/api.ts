// Mirrors backend/app/models.py. The frontend knows nothing about the provider's shapes.

export interface Match { id: string; name: string; country: string | null }
export interface SearchResult { query: string; matches: Match[] }
export interface Evidence {
  quote: string | null; url: string | null; read_on: string | null;
  checked_on: string | null; check_status: string | null;
}
export interface Fact {
  label: string; value: string | null;
  state: "stated" | "not_provided" | "no_limit" | "not_published" | "not_checked" | "by_category";
  note: string | null; stated_by_retailer: boolean; evidence: Evidence | null;
}
export interface Confidence { value: string | null; meaning: string | null }
export interface Retailer {
  id: string; name: string; country: string | null; currency: string | null; confidence: Confidence;
  reviewed_on: string | null; no_return_deadline: boolean;
  categories: { name: string; days: number | null; quote: string | null }[];
  has_member_window: boolean; member_terms: string | null;
  groups: { key: string; title: string; facts: Fact[] }[];
  sources: string[]; retrieved_at: string;
}
export interface Terms {
  adjusts: boolean | null; window_days: number | null; deadline: string | null; rules: string | null;
  competitor_match: boolean | null; exclusions: { name: string; quote: string | null }[]; conditions: string[]; evidence: Evidence;
}
export interface EligibilityResult {
  outcome: "identified" | "not_identified" | "inconclusive";
  reason: "within_window" | "window_closed" | "no_time_limit" | "category_needed" | "not_determined";
  retailer_id: string; retailer_name: string; purchase_date: string; channel: string;
  category: string | null; condition: string | null; deadline: string | null; days_left: number | null;
  window_days: number | null; facts: Fact[]; price_adjustment: Terms | null; confidence: Confidence;
  reviewed_on: string | null; sources: string[]; note: string | null; retrieved_at: string;
}
export interface PriceResult {
  outcome: "opportunity" | "no_opportunity" | "insufficient_information" | "inconclusive";
  route: "adjustment" | "return_and_rebuy" | "none";
  reason: string; retailer_id: string; retailer_name: string; purchase_date: string; currency: string | null;
  price_paid: number; current_price: number | null; difference: number | null; deadline: string | null;
  days_left: number | null; terms: Terms | null;
  fallback: { open: boolean | null; deadline: string | null; window_days: number | null;
    deadline_is_earliest: boolean | null; sources: string[] } | null;
  confidence: Confidence; retrieved_at: string;
}
export interface Tool {
  name: string; title: string; description: string; available: boolean;
  input_schema: { properties?: Record<string, SchemaProp>; required?: string[] };
}
export interface SchemaProp { type?: string; description?: string; default?: unknown; anyOf?: { type?: string }[] }
export interface ToolList { tools: Tool[]; discovered_count: number; excluded_count: number }
export interface ToolResult { tool: string; is_error: boolean; duration_ms: number; text: string; structured: unknown }

export class ApiError extends Error {
  constructor(message: string, public code: string, public correlationId = "", public fields: string[] = []) {
    super(message);
  }
}

// Not a secret. Set only when the API is hosted on a different origin from the site.
const BASE = import.meta.env.VITE_API_BASE ?? "";

export async function api<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE}/api/v1${path}`, {
      signal,
      ...(body === undefined
        ? {}
        : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    throw new ApiError("PolicyPilot could not be reached. Check your connection and try again.", "network");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    const e = data?.error;
    throw new ApiError(e?.message ?? "PolicyPilot could not complete that request.", e?.code ?? "internal",
      e?.correlation_id, e?.fields);
  }
  return data as T;
}
