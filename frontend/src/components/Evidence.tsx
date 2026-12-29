import { ExternalLink } from "lucide-react";

import type { Confidence, Evidence, Fact } from "../lib/api";
import { formatDate } from "../lib/format";

const CHECK_STATUS: Record<string, string> = {
  quote_confirmed: "The quoted sentence was on the retailer's page when last checked.",
  no_change_seen: "The page was readable and its rules had not changed when last checked.",
  changed_pending_review: "The page changed after this record was read.",
  not_machine_readable: "The page can't be checked automatically; rely on the read date.",
};

const EMPTY: Record<Fact["state"], string> = {
  stated: "Not provided",
  not_provided: "Not provided",
  no_limit: "No time limit stated",
  not_published: "No window published",
  not_checked: "Not checked yet",
  by_category: "Varies by category",
};

export function ExternalAnchor({ href, children }: { href: string; children: string }) {
  return (
    <a className="link inline-flex items-center gap-1 break-all" href={href} target="_blank" rel="noreferrer noopener">
      {children}
      <ExternalLink size={14} aria-hidden />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function EvidenceBlock({ evidence, label }: { evidence: Evidence; label: string }) {
  const { quote, url, read_on, checked_on, check_status } = evidence;
  if (!quote && !url && !read_on) return null;
  return (
    <div className="mt-2 border-l-4 border-eucalyptus pl-4 text-sm">
      {quote && <blockquote className="whitespace-pre-line">“{quote}”</blockquote>}
      {url && <p className="mt-1"><ExternalAnchor href={url}>{`Source for ${label.toLowerCase()}`}</ExternalAnchor></p>}
      {(read_on || checked_on || check_status) && (
        <details className="mt-1">
          <summary className="min-h-8 cursor-pointer py-1 text-moss">Source details</summary>
          <dl className="space-y-1 text-moss">
            {read_on && <div><dt className="inline">Read by the data provider: </dt><dd className="inline">{formatDate(read_on)}</dd></div>}
            {checked_on && <div><dt className="inline">Page last checked: </dt><dd className="inline">{formatDate(checked_on)}</dd></div>}
            {check_status && <div><dt className="sr-only">Check result</dt><dd>{CHECK_STATUS[check_status] ?? `Check status: ${check_status}`}</dd></div>}
          </dl>
        </details>
      )}
    </div>
  );
}

export function FactList({ facts }: { facts: Fact[] }) {
  return (
    <dl className="divide-y divide-line">
      {facts.map((fact, i) => (
        <div key={`${i}-${fact.label}`} className="py-4 first:pt-0 last:pb-0">
          <dt className="text-sm font-semibold text-moss">{fact.label}</dt>
          <dd>
            <p className={fact.value ? "mt-1 whitespace-pre-line" : "mt-1 text-moss italic"}>{fact.value ?? EMPTY[fact.state]}</p>
            {fact.note && <p className="hint">{fact.note}</p>}
            {fact.stated_by_retailer && <p className="hint">Stated by the retailer.</p>}
            {fact.evidence && <EvidenceBlock evidence={fact.evidence} label={fact.label} />}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ConfidenceNote({ confidence, reviewed }: { confidence: Confidence; reviewed?: string | null }) {
  return (
    <p className="text-sm text-moss">
      <span className="font-semibold">Provider confidence: </span>
      {confidence.value ? confidence.value.replaceAll("_", " ") : "not provided"}
      {confidence.meaning && ` — ${confidence.meaning}`}
      {reviewed && ` Record reviewed ${formatDate(reviewed)}.`}
    </p>
  );
}
