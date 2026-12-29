import type { EligibilityResult, PriceResult } from "./api";

// In memory on purpose: purchase details and provider data are never persisted.
export const results: { eligibility?: EligibilityResult; price?: PriceResult } = {};
