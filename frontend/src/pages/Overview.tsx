import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { SearchForm } from "../components/RetailerSearch";
import { loadActivity, outcomeLabel, rerunPath, TYPE_LABEL } from "../lib/activity";
import { formatDate } from "../lib/format";

const TASKS = [
  { title: "Understand a retailer's policy", cta: "Explore retailer policies", to: "/retailers" },
  { title: "Check return eligibility", cta: "Check a purchase", to: "/eligibility" },
  { title: "Check a price adjustment", cta: "Explore price adjustment", to: "/price-adjustment" },
];

const STEPS = [
  ["Find a retailer", "Search by name and pick the right one."],
  ["Read what is known", "See the policy information available, with its sources."],
  ["Explore an assessment", "Where supported, check a return or a price drop."],
];

export function Overview() {
  const navigate = useNavigate();
  const [{ entries, available }] = useState(() => loadActivity());
  return (
    <div className="page space-y-16">
      <section>
        <p className="eyebrow">YOUR PURCHASE COMPANION</p>
        <h1 className="max-w-[20ch] sm:text-6xl">Make more confident decisions about every purchase.</h1>
        <p className="lede">Understand retailer policies, check your return options and explore potential price adjustments — with information backed by identifiable sources.</p>
        <ul className="mt-10 grid gap-4 lg:grid-cols-3">
          {TASKS.map((task) => (
            <li key={task.to} className="feature flex flex-col justify-between gap-6 sm:p-6">
              <h2 className="text-xl">{task.title}</h2>
              <Link to={task.to} className="btn-primary px-3 text-[0.9375rem]">{task.cta}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="quick-search">
        <h2 id="quick-search" className="mb-4">Look up a retailer</h2>
        <SearchForm onSubmit={(q) => navigate(`/retailers?q=${encodeURIComponent(q)}`)} />
      </section>

      <section aria-labelledby="recent">
        <h2 id="recent" className="mb-4">Recent activity</h2>
        {!available ? (
          <p className="text-moss">Activity can't be read because browser storage is unavailable.</p>
        ) : entries.length === 0 ? (
          <p className="card text-moss">Nothing here yet. Policies you view and checks you run will appear here.</p>
        ) : (
          <ul className="card divide-y divide-line">
            {entries.slice(0, 3).map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                <span>
                  <strong>{e.retailerName}</strong>
                  <span className="block text-sm text-moss">{TYPE_LABEL[e.type]} · {outcomeLabel(e)} · {formatDate(e.at)}</span>
                </span>
                <Link className="btn-quiet" to={rerunPath(e)}>Run again<span className="sr-only">: {TYPE_LABEL[e.type]}, {e.retailerName}</span></Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="how">
        <h2 id="how" className="mb-4">How PolicyPilot works</h2>
        <ol className="space-y-4">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-pale font-mono text-sage">{i + 1}</span>
              <div><h3>{title}</h3><p className="text-moss">{text}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="trust" className="rounded-2xl bg-pale p-6">
        <h2 id="trust" className="text-lg">Where the information comes from</h2>
        <p className="mt-2">Retailer policy data is supplied by Pricemend. PolicyPilot is an independent demonstration project. <Link className="link" to="/about">About &amp; Data Sources</Link></p>
      </section>
    </div>
  );
}
