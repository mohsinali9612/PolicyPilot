import { Link } from "react-router";

import { ExternalAnchor } from "../components/Evidence";
import { PageHead } from "../components/ui";

const CONCEPTS = [
  ["Source provenance", "Where a policy statement came from, when the provider identifies it.", "It does not prove the statement is current or applies to you."],
  ["Verification status", "What the provider reports about its source or record.", "PolicyPilot does not rename or strengthen it."],
  ["Freshness", "When the underlying source was read or last checked, if supplied.", "Not the same as when PolicyPilot retrieved it."],
  ["Confidence", "The provider's own label, such as confirmed or unchecked.", "It is not a percentage or a probability."],
  ["Applicability", "The retailer, category, channel or conditions a rule applies to.", "A general rule does not override a category rule."],
  ["Assessment outcome", "The result for the details you entered.", "A successful request is not proof of eligibility."],
];

export function About() {
  return (
    <div className="page space-y-12">
      <PageHead eyebrow="ABOUT & DATA SOURCES" title="Know where the information comes from.">
        PolicyPilot helps you explore retailer policies and understand assessment results using information made available by its data provider. This page explains the sources, evidence and limitations behind that experience.
      </PageHead>

      <section aria-labelledby="provider" className="feature">
        <h2 id="provider">Pricemend</h2>
        <p className="mt-2">PolicyPilot uses retailer-policy information made available through Pricemend's API. Pricemend is the underlying data provider; PolicyPilot organizes the returned information into consumer-focused policy exploration and assessment experiences.</p>
        <ul className="mt-4 space-y-1">
          <li><ExternalAnchor href="https://pricemend.com">Pricemend website</ExternalAnchor></li>
          <li><ExternalAnchor href="https://pricemend.com/docs">Pricemend API documentation</ExternalAnchor></li>
          <li><ExternalAnchor href="https://pricemend.com/terms">Pricemend terms</ExternalAnchor></li>
        </ul>
      </section>

      <section aria-labelledby="evidence">
        <h2 id="evidence">Policy sources and evidence</h2>
        <p className="mt-2">The source of a policy statement is distinct from the API provider. Evidence appears beside supported policy details, and only the parts the provider returns:</p>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li><strong>Policy fact</strong>: the specific rule or condition.</li>
          <li><strong>Source</strong>: where the provider says it came from.</li>
          <li><strong>Supporting text</strong>: a quoted excerpt.</li>
          <li><strong>Status and timing</strong>: the provider's check status and dates.</li>
          <li><strong>Applicability</strong>: the scope of the rule.</li>
        </ul>
      </section>

      <section aria-labelledby="interpret">
        <h2 id="interpret" className="mb-4">How to interpret it</h2>
        <dl className="card divide-y divide-line">
          {CONCEPTS.map(([term, meaning, caveat]) => (
            <div key={term} className="py-4 first:pt-0 last:pb-0">
              <dt className="font-semibold">{term}</dt>
              <dd>{meaning} <span className="text-moss">{caveat}</span></dd>
            </div>
          ))}
        </dl>
        <p className="mt-3">Missing evidence does not mean a retailer has no policy. “Not provided”, “not published”, “not checked” and “request failed” are different things.</p>
      </section>

      <section aria-labelledby="privacy">
        <h2 id="privacy">Data handling and privacy</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>No account is needed.</li>
          <li>When you search or run a check, the PolicyPilot server sends what you entered to Pricemend: the search text, or the retailer, purchase date, channel and any category, condition, prices or loyalty-tier answer. The Developer Lab sends the arguments you type.</li>
          <li>PolicyPilot has no database. Its server logs record error types and request references, not the values you entered.</li>
          <li><Link className="link" to="/history">My Activity</Link> stays in this browser for up to 30 days and is not synced. Clearing it does not delete records held by Pricemend or retailers.</li>
          <li>The provider API key stays on the server.</li>
        </ul>
      </section>

      <section aria-labelledby="limits">
        <h2 id="limits">Limitations and independence</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Retailer policies can change.</li>
          <li>PolicyPilot does not independently audit sources or provider statuses.</li>
          <li>Retailers may apply extra conditions to a purchase.</li>
          <li>Assessments are informational and do not guarantee a refund, return, price adjustment or retailer approval.</li>
          <li>PolicyPilot does not submit returns, claims or price-adjustment requests.</li>
        </ul>
        <p className="mt-4 rounded-2xl bg-pale p-5 font-medium">PolicyPilot is an independently developed demonstration project. It is not affiliated with, endorsed by, or an official product of Pricemend or any retailer.</p>
      </section>
    </div>
  );
}
