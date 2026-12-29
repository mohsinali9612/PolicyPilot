import { describe, expect, it } from "vitest";

import { priceSchema } from "../pages/PriceAdjustment";
import { clearActivity, KEY, loadActivity, MAX_AGE_MS, MAX_ENTRIES, outcomeLabel, recordActivity, rerunPath } from "./activity";
import { formatDate, formatMoney } from "./format";
import { buildArguments, kindOf } from "./schema";

function memory(initial?: string) {
  const data = new Map(initial === undefined ? [] : [[KEY, initial]]);
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}
const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => {}, removeItem: () => { throw new Error("blocked"); } };
const check = { type: "return_check", retailerId: "shop", retailerName: "Shop", outcome: "inconclusive" } as const;

describe("activity", () => {
  it("expires after 30 days and caps the list", () => {
    const store = memory();
    recordActivity(check, store, 0);
    expect(loadActivity(store, MAX_AGE_MS - 1).entries).toHaveLength(1);
    expect(loadActivity(store, MAX_AGE_MS).entries).toHaveLength(0);
    expect(store.data.get(KEY)).toBe("[]");
    for (let i = 0; i < MAX_ENTRIES + 5; i++) recordActivity(check, store, 1000 + i);
    expect(loadActivity(store, 2000).entries).toHaveLength(MAX_ENTRIES);
  });

  it("drops corrupted rows and unexpected fields", () => {
    expect(loadActivity(memory("{nope")).entries).toEqual([]);
    const row = { id: "1", at: new Date().toISOString(), ...check, rawResponse: "secret" };
    const store = memory(JSON.stringify([row, { id: "2" }, null]));
    expect(loadActivity(store).entries).toHaveLength(1);
    expect(store.data.get(KEY)).not.toContain("secret");
  });

  it("dedupes repeated policy views but not checks", () => {
    const store = memory();
    const view = { type: "policy_research", retailerId: "shop", retailerName: "Shop" } as const;
    recordActivity(view, store, 1000);
    recordActivity(view, store, 2000);
    recordActivity(check, store, 3000);
    recordActivity(check, store, 4000);
    expect(loadActivity(store, 5000).entries).toHaveLength(3);
  });

  it("reports blocked storage instead of claiming success", () => {
    expect(loadActivity(blocked).available).toBe(false);
    expect(recordActivity(check, blocked)).toBe(false);
    expect(clearActivity(blocked)).toBe(false);
  });

  it("labels policy views neutrally and carries only the retailer id into a rerun", () => {
    const base = { id: "1", at: "", retailerId: "shop", retailerName: "Shop" };
    expect(outcomeLabel({ ...base, type: "policy_research" })).toBe("Policy information viewed");
    expect(outcomeLabel({ ...base, type: "price_check" })).toBe("Outcome not available");
    expect(rerunPath({ ...base, type: "price_check" })).toBe("/price-adjustment?retailer=shop");
  });
});

describe("price form", () => {
  const ok = { retailerId: "shop", purchaseDate: "2026-01-01", channel: "online", pricePaid: "100.00", currentPrice: "0", member: false };
  it("accepts a zero current price", () => expect(priceSchema.safeParse(ok).success).toBe(true));
  it.each([{ pricePaid: "0" }, { currentPrice: "" }, { pricePaid: "1.999" }, { pricePaid: "-1" }, { purchaseDate: "2999-01-01" }])(
    "rejects %o", (bad) => expect(priceSchema.safeParse({ ...ok, ...bad }).success).toBe(false));
});

describe("tool forms", () => {
  const props = { store: { type: "string" }, days: { type: "integer" }, member: { type: "boolean" }, country: { anyOf: [{ type: "string" }, { type: "null" }] } };
  it("omits blanks and keeps types", () => {
    expect(buildArguments(props, ["store"], { store: "a", days: "30", member: "false", country: "" }).args)
      .toEqual({ store: "a", days: 30, member: false });
  });
  it("reports missing and malformed values", () => {
    expect(Object.keys(buildArguments(props, ["store"], { days: "1.5" }).errors)).toEqual(["store", "days"]);
  });
  it("refuses shapes it cannot represent", () => expect(kindOf({ type: "object" })).toBeNull());
});

describe("formatting", () => {
  it("keeps date-only values on the same day", () => expect(formatDate("2026-12-27")).toContain("27"));
  it("does not guess a currency", () => expect(formatMoney(5, null)).toBe("5.00"));
  it("does not turn a missing date into one", () => expect(formatDate(null)).toBe("Not provided"));
});
