import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { z } from "zod";

import { ConfidenceNote, ExternalAnchor, FactList, EvidenceBlock } from "../components/Evidence";
import { RetailerPicker } from "../components/RetailerPicker";
import { ErrorNotice, Field, PageHead } from "../components/ui";
import { useRetailerChoice } from "../components/useRetailerChoice";
import { Wizard } from "../components/Wizard";
import { recordActivity } from "../lib/activity";
import { api, type EligibilityResult } from "../lib/api";
import { formatDate, today } from "../lib/format";
import { results } from "../lib/results";

export const purchaseShape = {
  retailerId: z.string().min(1, "Choose a retailer."),
  purchaseDate: z.string().min(1, "Enter the purchase date.").refine((d) => d <= today(), "The purchase date can't be in the future."),
  channel: z.enum(["online", "in_store"]),
};
const schema = z.object({ ...purchaseShape, category: z.string(), condition: z.enum(["", "unopened", "opened", "used"]) });
type Values = z.infer<typeof schema>;

export const CHANNEL = { online: "Online", in_store: "In store" };
const CONDITION = { "": "Not specified", unopened: "Unopened", opened: "Opened", used: "Used" };

export function EligibilityCheck() {
  const navigate = useNavigate();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { retailerId: "", purchaseDate: "", channel: "online", category: "", condition: "" },
  });
  const retailer = useRetailerChoice((id) => {
    form.setValue("retailerId", id, { shouldValidate: !!id });
    form.setValue("category", ""); // categories belong to one retailer
  });
  const values = form.watch();
  const errors = form.formState.errors;
  const categories = retailer.record.data?.categories ?? [];

  async function submit(v: Values) {
    const result = await api<EligibilityResult>("/eligibility/assess", {
      retailer_id: v.retailerId, purchase_date: v.purchaseDate, channel: v.channel,
      category: v.category || null, condition: v.condition || null,
    });
    results.eligibility = result;
    recordActivity({ type: "return_check", retailerId: v.retailerId, retailerName: result.retailer_name, outcome: result.outcome });
    navigate("/eligibility/results");
  }

  return (
    <div className="page-form">
      <PageHead eyebrow="RETURN ELIGIBILITY" title="Check your return options.">
        An informational assessment based on the retailer's published policy. The retailer makes the final decision.
      </PageHead>
      <Wizard
        form={form}
        onSubmit={submit}
        submitLabel="Check eligibility"
        processingLabel="Checking the available return information…"
        note="PolicyPilot sends these details to its data provider to assess the return window. It does not submit a return to the retailer."
        steps={[
          {
            title: "Purchase Information",
            fields: ["retailerId", "purchaseDate", "channel"],
            review: [
              ["Retailer", retailer.picked?.name ?? ""],
              ["Purchase date", formatDate(values.purchaseDate)],
              ["Bought", CHANNEL[values.channel]],
            ],
            content: (
              <>
                <RetailerPicker value={retailer.picked} error={errors.retailerId?.message} onPick={retailer.pick} onChange={retailer.change} />
                <Field label="Purchase date" error={errors.purchaseDate?.message}>
                  {(p) => <input {...p} type="date" max={today()} className="input" {...form.register("purchaseDate")} />}
                </Field>
                <Field label="Where did you buy it?">
                  {(p) => (
                    <select {...p} className="input" {...form.register("channel")}>
                      <option value="online">Online</option>
                      <option value="in_store">In store</option>
                    </select>
                  )}
                </Field>
              </>
            ),
          },
          {
            title: "Item Details",
            fields: ["category", "condition"],
            review: [
              ...(categories.length ? [["Category", values.category || "Not specified"] as [string, string]] : []),
              ["Condition", CONDITION[values.condition]],
            ],
            content: (
              <>
                {retailer.record.isError && <ErrorNotice error={retailer.record.error} onRetry={() => void retailer.record.refetch()} title="Category options not loaded" />}
                {categories.length > 0 && (
                  <Field label="Item category (optional)" hint="This retailer publishes different windows for some categories.">
                    {(p) => (
                      <select {...p} className="input" {...form.register("category")}>
                        <option value="">Not specified</option>
                        {categories.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                      </select>
                    )}
                  </Field>
                )}
                <Field label="Item condition (optional)">
                  {(p) => (
                    <select {...p} className="input" {...form.register("condition")}>
                      {Object.entries(CONDITION).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  )}
                </Field>
              </>
            ),
          },
        ]}
      />
    </div>
  );
}

function heading(r: EligibilityResult): [string, string, string] {
  if (r.outcome === "identified")
    return ["This purchase appears to be within the return window.",
      "Based on the policy information available. Conditions below still apply, and the retailer decides whether to accept a return.", "bg-success-bg"];
  if (r.outcome === "not_identified")
    return r.reason === "window_closed"
      ? ["The published return window appears to have closed.", "The retailer may still make exceptions that this information doesn't cover.", "bg-pale"]
      : ["No return opportunity was identified.", "The provider did not give a more specific reason.", "bg-pale"];
  if (r.reason === "no_time_limit")
    return ["No return deadline is published.",
      "This retailer states no time limit on returns, so PolicyPilot shows no deadline. The retailer may still judge each return individually.", "bg-info-bg"];
  if (r.reason === "category_needed")
    return ["The return window depends on the item category.",
      "Run the check again and choose the item's category. If it isn't listed, read the retailer's policy. PolicyPilot shows no deadline here.", "bg-warning-bg"];
  return ["We couldn't determine the outcome.", "The available policy information doesn't support a definite answer. This is not a refusal.", "bg-warning-bg"];
}

export function MissingResult({ to }: { to: string }) {
  return (
    <div className="page">
      <h1>This result is no longer available.</h1>
      <p className="lede">Results are kept only for the current visit and aren't saved.</p>
      <Link className="btn-primary mt-6" to={to}>Start a new check</Link>
    </div>
  );
}

export function EligibilityResults() {
  const r = results.eligibility;
  if (!r) return <MissingResult to="/eligibility" />;
  const [title, text, tone] = heading(r);
  const pa = r.price_adjustment;
  return (
    <div className="page space-y-8">
      <p className="eyebrow mb-0">{r.retailer_name} · Bought {formatDate(r.purchase_date)} · {CHANNEL[r.channel as keyof typeof CHANNEL]}</p>
      <section aria-labelledby="outcome" className={`rounded-[20px] border border-line p-6 shadow-md sm:p-8 ${tone}`}>
        <h1 id="outcome" className="sm:text-4xl">{title}</h1>
        <p className="mt-3 text-lg">{text}</p>
        {r.deadline && (
          <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-3 tabular-nums">
            <div><dt className="text-sm text-moss">Return deadline</dt><dd className="text-2xl font-semibold">{formatDate(r.deadline)}</dd></div>
            {r.days_left !== null && r.days_left >= 0 && <div><dt className="text-sm text-moss">Days left</dt><dd className="text-2xl font-semibold">{r.days_left}</dd></div>}
            {r.window_days !== null && <div><dt className="text-sm text-moss">Window</dt><dd className="text-2xl font-semibold">{r.window_days} days</dd></div>}
          </dl>
        )}
      </section>

      <section aria-labelledby="facts" className="card">
        <h2 id="facts" className="mb-4">Policy and conditions</h2>
        <FactList facts={r.facts} />
      </section>

      {pa && (
        <section aria-labelledby="pa" className="card">
          <h2 id="pa">Price adjustment</h2>
          <p className="mt-2">
            {pa.adjusts === null ? "Whether this retailer refunds price drops is not known."
              : pa.adjusts ? "This retailer publishes a price-adjustment policy." : "The provider records no price-drop refund for this retailer."}
          </p>
          {pa.window_days !== null && <p>Price-adjustment window: {pa.window_days} days{pa.deadline && ` (to ${formatDate(pa.deadline)})`}. This is not the return deadline.</p>}
          {pa.rules && <p className="mt-2 text-moss">{pa.rules}</p>}
          {pa.conditions.map((c) => <p key={c} className="mt-2 font-semibold">{c}</p>)}
          <EvidenceBlock evidence={pa.evidence} label="Price adjustment" />
        </section>
      )}

      <section aria-labelledby="limits" className="text-sm text-moss">
        <h2 id="limits" className="mb-2 text-lg text-deep">About this result</h2>
        <ConfidenceNote confidence={r.confidence} reviewed={r.reviewed_on} />
        {r.note && <p className="mt-1">{r.note}</p>}
        {r.sources.map((url) => <p key={url}><ExternalAnchor href={url}>{url}</ExternalAnchor></p>)}
        <p className="mt-1">Assessed {formatDate(r.retrieved_at)}. Retailer policies can change, and the retailer makes the final determination.</p>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link className="btn-primary" to={`/retailers/${r.retailer_id}`}>Review the full policy</Link>
        <Link className="btn-secondary" to="/eligibility">Check another purchase</Link>
        <Link className="btn-quiet" to={`/price-adjustment?retailer=${r.retailer_id}`}>Explore price adjustment</Link>
      </div>
    </div>
  );
}
