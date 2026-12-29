import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { useRetailer } from "../pages/RetailerDetail";
import type { Picked } from "./RetailerPicker";

/** Retailer from ?retailer=<exact id> or picked in the wizard, plus its record when needed. */
export function useRetailerChoice(onSelect: (id: string) => void) {
  const [params] = useSearchParams();
  const preset = params.get("retailer") ?? "";
  const [choice, setChoice] = useState<{ id: string; name?: string } | null>(
    /^[a-z0-9_]{1,80}$/.test(preset) ? { id: preset } : null,
  );
  // Register a preselected retailer with the form once, on mount.
  useEffect(() => {
    if (choice) onSelect(choice.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const record = useRetailer(choice?.id);
  const name = choice?.name ?? record.data?.name;
  return {
    record,
    picked: choice ? { id: choice.id, name: name ?? "Loading retailer…" } : null,
    pick(r: Picked) { setChoice(r); onSelect(r.id); },
    change() { setChoice(null); onSelect(""); },
  };
}
