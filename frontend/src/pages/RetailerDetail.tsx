import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Link, useLocation, useParams } from "react-router";

import { ConfidenceNote, ExternalAnchor, FactList } from "../components/Evidence";
import { ErrorNotice, Loading } from "../components/ui";
import { recordActivity } from "../lib/activity";
import { api, type Retailer } from "../lib/api";
import { formatDate } from "../lib/format";

export const useRetailer = (id: string | undefined) =>
  useQuery({
    queryKey: ["retailer", id],
    queryFn: ({ signal }) => api<Retailer>(`/retailers/${encodeURIComponent(id!)}`, undefined, signal),
    enabled: !!id,
  });

export function RetailerDetail() {
  const { retailerId } = useParams();
  const from = (useLocation().state as { q?: string } | null)?.q;
  const retailer = useRetailer(retailerId);
  const data = retailer.data;

  useEffect(() => {
    if (data) recordActivity({ type: "policy_research", retailerId: data.id, retailerName: data.name });
  }, [data]);

  return (
    <div className="page">
      <Link className="btn-quiet mb-6 -ml-2" to={from ? `/retailers?q=${encodeURIComponent(from)}` : "/retailers"}>← Back to search</Link>
      {retailer.isPending && <Loading label="Loading the retailer's policy…" />}
      {retailer.isError && <ErrorNotice error={retailer.error} onRetry={() => void retailer.refetch()} title="Policy not loaded" />}
      {data && (
        <article className="space-y-8">
          <header>
            <p className="eyebrow">RETAILER POLICY</p>
            <h1>{data.name}</h1>
            <p className="lede">{[data.country && `Country: ${data.country}`, data.currency && `Currency: ${data.currency}`].filter(Boolean).join(" · ")}</p>
            <div className="mt-3"><ConfidenceNote confidence={data.confidence} reviewed={data.reviewed_on} /></div>
          </header>

          {data.groups.map((group) => (
            <section key={group.key} aria-labelledby={`g-${group.key}`} className="card">
              <h2 id={`g-${group.key}`} className="mb-4">{group.title}</h2>
              <FactList facts={group.facts} />
            </section>
          ))}

          {data.sources.length > 0 && (
            <section aria-labelledby="sources">
              <h2 id="sources" className="text-lg">Pages the provider cites for this record</h2>
              <ul className="mt-2 space-y-1">
                {data.sources.map((url) => <li key={url}><ExternalAnchor href={url}>{url}</ExternalAnchor></li>)}
              </ul>
            </section>
          )}
          <p className="text-sm text-moss">Supporting text is shown only where the provider returned it. Retrieved by PolicyPilot {formatDate(data.retrieved_at)}.</p>

          <section aria-label="Next steps" className="flex flex-col gap-3 sm:flex-row">
            <Link className="btn-primary" to={`/eligibility?retailer=${data.id}`}>Check return eligibility</Link>
            <Link className="btn-secondary" to={`/price-adjustment?retailer=${data.id}`}>Check a price adjustment</Link>
          </section>
        </article>
      )}
    </div>
  );
}
