import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";

import { PageHead } from "../components/ui";
import { clearActivity, loadActivity, outcomeLabel, rerunPath, TYPE_LABEL, type Entry } from "../lib/activity";

const when = (iso: string) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

function Again({ entry }: { entry: Entry }) {
  return (
    <Link className="btn-quiet" to={rerunPath(entry)}>
      {entry.type === "policy_research" ? "View policy" : "Run again"}
      <span className="sr-only">: {TYPE_LABEL[entry.type]}, {entry.retailerName}</span>
    </Link>
  );
}

export function Activity() {
  const [activity, setActivity] = useState(() => loadActivity());
  const [search, setSearch] = useState("");
  const [type, setType] = useState<Entry["type"] | "all">("all");
  const [failed, setFailed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const { entries, available } = activity;

  const shown = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return entries.filter((e) => (type === "all" || e.type === type) && e.retailerName.toLowerCase().includes(needle));
  }, [entries, search, type]);
  const filtered = search !== "" || type !== "all";
  const reset = () => { setSearch(""); setType("all"); };

  function clear() {
    const ok = clearActivity();
    setFailed(!ok);
    if (ok) setActivity({ entries: [], available: true });
    dialog.current?.close();
  }

  return (
    <div className="page-wide">
      <PageHead eyebrow="YOUR ACTIVITY" title="Your recent activity.">
        Review the retailer policies and assessments you've explored in this browser.
      </PageHead>
      <p className="-mt-6 mb-8 text-sm text-moss">
        Your activity is saved only in this browser. It isn't synced across devices. Entries are removed after 30 days, or sooner if your browser clears its storage.
      </p>

      {!available ? (
        <div role="alert" className="card">Local history can't be read or saved because browser storage is unavailable. The rest of PolicyPilot still works.</div>
      ) : entries.length === 0 ? (
        <div className="feature">
          <h2>Your activity will appear here.</h2>
          <p className="mt-2 text-moss">When you explore a retailer policy or run an assessment, you'll find a record of it here in this browser.</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link className="btn-primary" to="/retailers">Explore retailer policies</Link>
            <Link className="btn-secondary" to="/eligibility">Check return eligibility</Link>
            <Link className="btn-secondary" to="/price-adjustment">Check a price adjustment</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1"><span className="label">Search by retailer</span>
              <input type="search" className="input" value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
            <label><span className="label">Activity type</span>
              <select className="input" value={type} onChange={(e) => setType(e.target.value as typeof type)}>
                <option value="all">All activity</option>
                <option value="policy_research">Policy research</option>
                <option value="return_check">Return checks</option>
                <option value="price_check">Price checks</option>
              </select>
            </label>
            {filtered && <button type="button" className="btn-quiet min-h-12" onClick={reset}>Clear filters</button>}
          </div>
          <p role="status" className="mb-3 text-sm text-moss">{shown.length} of {entries.length} entries</p>

          {shown.length === 0 ? (
            <div className="card"><p>No activity matches these filters.</p><button type="button" className="btn-secondary mt-3" onClick={reset}>Clear filters</button></div>
          ) : (
            <>
              <div className="card hidden p-0! md:block">
                <table className="w-full text-left">
                  <caption className="sr-only">Your recent activity, newest first</caption>
                  <thead className="text-sm text-moss">
                    <tr>{["Date", "Retailer", "Activity", "Outcome", "Action"].map((h) => <th key={h} scope="col" className="px-5 py-3">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {shown.map((e) => (
                      <tr key={e.id} className="border-t border-line hover:bg-pale/50">
                        <td className="px-5 py-2 tabular-nums"><time dateTime={e.at}>{when(e.at)}</time></td>
                        <th scope="row" className="px-5 py-2">{e.retailerName}</th>
                        <td className="px-5 py-2">{TYPE_LABEL[e.type]}</td>
                        <td className="px-5 py-2">{outcomeLabel(e)}</td>
                        <td className="px-3 py-2"><Again entry={e} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="card divide-y divide-line md:hidden">
                {shown.map((e) => (
                  <li key={e.id} className="py-4 first:pt-0 last:pb-0">
                    <strong className="block">{e.retailerName}</strong>
                    <span className="block">{TYPE_LABEL[e.type]}</span>
                    <span className="block">{outcomeLabel(e)}</span>
                    <time className="block text-sm text-moss" dateTime={e.at}>{when(e.at)}</time>
                    <Again entry={e} />
                  </li>
                ))}
              </ul>
            </>
          )}
          <button type="button" className="btn-quiet mt-6 text-danger" onClick={() => dialog.current?.showModal()}>Clear activity</button>
        </>
      )}
      {failed && <p role="alert" className="error-text">Activity could not be cleared. Your records are unchanged.</p>}

      <dialog ref={dialog} aria-labelledby="clear-title" className="m-auto max-w-md rounded-2xl border border-line bg-chalk p-6 text-deep shadow-lg backdrop:bg-deep/40">
        <h2 id="clear-title">Clear all activity?</h2>
        <p className="mt-2">This removes the activity PolicyPilot saved in this browser. It doesn't delete anything held by the data provider or a retailer.</p>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="button" className="btn-primary" onClick={clear}>Clear activity</button>
        </div>
      </dialog>
    </div>
  );
}
