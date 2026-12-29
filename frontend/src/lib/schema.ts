import type { SchemaProp } from "./api";

export type Kind = "string" | "integer" | "number" | "boolean";

/** The schema shapes this form can represent. Anything else is reported, never dropped. */
export function kindOf(prop: SchemaProp): Kind | null {
  const types = prop.anyOf ? prop.anyOf.map((a) => a.type).filter((t) => t !== "null") : [prop.type];
  const [type] = types;
  return types.length === 1 && (type === "string" || type === "integer" || type === "number" || type === "boolean") ? type : null;
}

/** Blank optional values are omitted; required blanks and bad numbers become field errors. */
export function buildArguments(
  props: Record<string, SchemaProp>, required: string[], input: Record<string, string>,
): { args: Record<string, unknown>; errors: Record<string, string> } {
  const args: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const [name, prop] of Object.entries(props)) {
    const kind = kindOf(prop);
    const raw = (input[name] ?? "").trim();
    if (!raw) {
      if (required.includes(name)) errors[name] = "This field is required.";
    } else if (kind === "boolean") {
      args[name] = raw === "true";
    } else if (kind === "integer" || kind === "number") {
      const value = Number(raw);
      if (!Number.isFinite(value) || (kind === "integer" && !Number.isInteger(value))) errors[name] = "Enter a valid number.";
      else args[name] = value;
    } else {
      args[name] = raw;
    }
  }
  return { args, errors };
}
