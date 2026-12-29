import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { z } from "zod";

import { ConfidenceNote, EvidenceBlock, ExternalAnchor } from "../components/Evidence";
import { RetailerPicker } from "../components/RetailerPicker";
import { Field, PageHead } from "../components/ui";
import { useRetailerChoice } from "../components/useRetailerChoice";
import { Wizard } from "../components/Wizard";
import { recordActivity } from "../lib/activity";
import { api, type PriceResult } from "../lib/api";
import { formatDate, formatMoney, today } from "../lib/format";
import { results } from "../lib/results";
import { CHANNEL, MissingResult, purchaseShape } from "./Eligibility";

const money = z.string().trim().regex(/^\d{1,8}(\.\d{1,2})?$/, "Enter an amount such as 49.99.");
export const priceSchema = z.object({
  ...purchaseShape,
  pricePaid: money.refine((v) => Number(v) > 0, "The price paid must be more than zero."),
  currentPrice: money,
  member: z.boolean(),
});
type Values = z.infer<typeof priceSchema>;

export function PriceCheck() {
  const navigate = useNavigate();
  const form = useForm<Values>({
    resolver: zodResolver(priceSchema),
    defaultValues: { retailerId: "", purchaseDate: "", channel: "online", pricePaid: "", currentPrice: "", member: false },
  });
  const retailer = useRetailerChoice((id) => {
    form.setValue("retailerId", id, { shouldValidate: !!id });
    form.setValue("member", false); // membership terms belong to one retailer
  });
  const values = form.watch();
  const errors = form.formState.errors;
  const record = retailer.record.data;
  const currency = record?.currency ?? null;
  const shown = (v: string) => (v ? formatMoney(Number(v), currency) : "");
  const unit = currency ? ` (${currency})` : "";

  async function submit(v: Values) {
    const result = await api<PriceResult>("/price-adjustment/assess", {
      retailer_id: v.retailerId, purchase_date: v.purchaseDate, channel: v.channel,
      price_paid: Number(v.pricePaid), current_price: Number(v.currentPrice), member: v.member,
    });
    results.price = result;
    recordActivity({
      type: "price_check", retailerId: v.retailerId, retailerName: result.retailer_name,
      outcome: result.outcome === "opportunity" ? "identified" : result.outcome === "no_opportunity" ? "not_identified" : result.outcome,
    });
    navigate("/price-adjustment/results");
  }

  return (
    <div className="page-form">
      <PageHead eyebrow="PRICE ADJUSTMENT CHECK" title="Check for a price adjustment.">
        Share a few details about your purchase to explore whether the retailer's price-adjustment policy may apply.
      </PageHead>
      <Wizard
        form={form}
        onSubmit={submit}
        submitLabel="Check price adjustment"
        processingLabel="Checking the available price-adjustment information…"
        note="PolicyPilot will use these details to check the available price-adjustment information. The assessment is informational and does not submit a request to the retailer or guarantee an adjustment."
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
            title: "Product & Price Information",
            fields: ["pricePaid", "currentPrice", "member"],
            review: [
              ["Price paid", shown(values.pricePaid)],
              ["Current price", shown(values.currentPrice)],
              ...(record?.has_member_window ? [["Paid loyalty member", values.member ? "Yes" : "No"] as [string, string]] : []),
            ],
            content: (
              <>
                <Field label={`Price you paid${unit}`} error={errors.pricePaid?.message}>
                  {(p) => <input {...p} inputMode="decimal" autoComplete="off" className="input tabular-nums" {...form.register("pricePaid")} />}
                </Field>
                <Field label={`Price now${unit}`} hint="The current price of the same item at this retailer. PolicyPilot does not look it up or match products." error={errors.currentPrice?.message}>
                  {(p) => <input {...p} inputMode="decimal" autoComplete="off" className="input tabular-nums" {...form.register("currentPrice")} />}
                </Field>
                {record?.has_member_window && (
                  <div>
                    <label className="flex min-h-11 items-center gap-3">
                      <input type="checkbox" className="size-5 accent-sage" {...form.register("member")} />
                      I hold this retailer's paid loyalty tier
                    </label>
                    {record.member_terms && <p className="hint">{record.member_terms}</p>}
                  </div>
                )}
              </>
            ),
          },
        ]}
      />
    </div>
  );
}

const REASON: Record<string, string> = {
  adjustment_available: "The current price is lower and the adjustment window on record is still open.",
  return_and_rebuy: "A refund of the difference isn't established, but the return window on record is still open. Returning the item and buying it again may capture the lower price.",
  no_drop: "The current price you entered isn't lower than what you paid.",
  no_route: "There is no adjustment window or open return window on record for this purchase.",
  adjustment_window_closed: "The adjustment window on record has closed.",
  adjustment_window_unstated: "This retailer refunds price drops but publishes no time limit for asking, so there is no deadline to show. Ask soon.",
  price_unknown: "No current price could be established, so the prices couldn't be compared.",
  unrecognised: "The data provider returned a result PolicyPilot doesn't recognise yet.",
};

function heading(r: PriceResult): [string, string] {
  if (r.outcome === "opportunity")
    return [r.route === "return_and_rebuy" ? "A potential return-and-rebuy opportunity was identified." : "A potential price-adjustment opportunity was identified.", "bg-success-bg"];
  if (r.outcome === "no_opportunity") return ["No price-adjustment opportunity was identified.", "bg-pale"];
  if (r.outcome === "insufficient_information") return ["More information is needed.", "bg-info-bg"];
  return ["We couldn't determine the outcome.", "bg-warning-bg"];
}

export function PriceResults() {
  const r = results.price;
  if (!r) return <MissingResult to="/price-adjustment" />;
  const [title, tone] = heading(r);
  const t = r.terms;
  return (
    <div className="page space-y-8">
      <p className="eyebrow mb-0">PRICE ADJUSTMENT ASSESSMENT · {r.retailer_name} · Bought {formatDate(r.purchase_date)}</p>
      <section aria-labelledby="outcome" className={`rounded-[20px] border border-line p-6 shadow-md sm:p-8 ${tone}`}>
        <h1 id="outcome" className="sm:text-4xl">{title}</h1>
        <p className="mt-3 text-lg">{REASON[r.reason] ?? REASON.unrecognised}</p>
        {r.deadline && (
          <p className="mt-3 font-semibold">
            Act by {formatDate(r.deadline)}
            {r.days_left !== null && r.days_left >= 0 && ` (${r.days_left} days left)`}
            {r.route === "return_and_rebuy" && r.fallback?.deadline_is_earliest && " — this is the earliest possible deadline"}
          </p>
        )}
      </section>

      {r.current_price !== null && r.difference !== null && (
        <section aria-labelledby="compare" className="card">
          <h2 id="compare" className="mb-4">Price comparison</h2>
          <dl className="grid gap-4 tabular-nums sm:grid-cols-3">
            <div><dt className="text-sm text-moss">Price paid (entered by you)</dt><dd className="text-2xl font-semibold">{formatMoney(r.price_paid, r.currency)}</dd></div>
            <div><dt className="text-sm text-moss">Current price (entered by you)</dt><dd className="text-2xl font-semibold">{formatMoney(r.current_price, r.currency)}</dd></div>
            <div><dt className="text-sm text-moss">Price difference</dt><dd className="text-2xl font-semibold">{formatMoney(r.difference, r.currency)}</dd></div>
          </dl>
          <p className="hint">The difference is not a guaranteed refund.</p>
        </section>
      )}

      <section aria-labelledby="policy" className="card">
        <h2 id="policy">Policy and conditions</h2>
        {t ? (
          <>
            <p className="mt-2">Price-adjustment window: {t.window_days === null ? "not provided" : `${t.window_days} days`}</p>
            {t.rules && <p className="mt-2">{t.rules}</p>}
            <EvidenceBlock evidence={t.evidence} label="Price adjustment" />
            {t.conditions.map((c) => <p key={c} className="mt-2 font-semibold">{c}</p>)}
            {t.exclusions.length > 0 && (
              <>
                <h3 className="mt-5">Exclusions on record</h3>
                <ul className="mt-2 list-disc space-y-2 pl-5">
                  {t.exclusions.map((x, i) => <li key={`${i}-${x.name}`}><strong>{x.name}</strong>{x.quote && <span className="block text-sm text-moss">“{x.quote}”</span>}</li>)}
                </ul>
              </>
            )}
          </>
        ) : <p className="mt-2 text-moss">No policy details were returned with this result.</p>}
      </section>

      {r.route === "return_and_rebuy" && r.fallback && r.fallback.sources.length > 0 && (
        <section aria-labelledby="fallback" className="card">
          <h2 id="fallback" className="text-lg">Sources for the return window</h2>
          {r.fallback.sources.map((url) => <p key={url}><ExternalAnchor href={url}>{url}</ExternalAnchor></p>)}
        </section>
      )}

      <section aria-labelledby="limits" className="text-sm text-moss">
        <h2 id="limits" className="mb-2 text-lg text-deep">About this result</h2>
        <ConfidenceNote confidence={r.confidence} />
        <p className="mt-1">Assessed {formatDate(r.retrieved_at)}. This result reflects the information available to PolicyPilot for this assessment. Retailer policies and decisions may vary, and the retailer makes the final determination.</p>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link className="btn-primary" to={`/retailers/${r.retailer_id}`}>Review retailer policy</Link>
        <Link className="btn-secondary" to="/price-adjustment">Check another purchase</Link>
        <Link className="btn-quiet" to="/">Explore another task</Link>
      </div>
    </div>
  );
}
