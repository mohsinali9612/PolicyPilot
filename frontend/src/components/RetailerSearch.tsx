import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Search } from "lucide-react";
import { useState, type ReactNode } from "react";

import { api, type Match, type SearchResult } from "../lib/api";
import { ErrorNotice, Field, Loading } from "./ui";

/** `nested` renders without a <form> so the search can sit inside the wizard's form. */
export function SearchForm({ initial = "", nested, onSubmit }: { initial?: string; nested?: boolean; onSubmit: (q: string) => void }) {
  const [text, setText] = useState(initial);
  const [error, setError] = useState("");
  function submit() {
    const q = text.trim();
    setError(q ? "" : "Enter a retailer name.");
    if (q) onSubmit(q);
  }
  const Tag = nested ? "div" : "form";
  return (
    <Tag role="search" {...(!nested && { noValidate: true, onSubmit: (e: { preventDefault(): void }) => { e.preventDefault(); submit(); } })}>
      <Field label="Retailer name" error={error}>
        {(props) => (
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              {...props} type="search" className="input" maxLength={100} value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (nested && e.key === "Enter") { e.preventDefault(); submit(); } }}
            />
            <button type={nested ? "button" : "submit"} onClick={nested ? submit : undefined} className="btn-primary min-h-12">
              <Search size={18} aria-hidden /> Search
            </button>
          </div>
        )}
      </Field>
    </Tag>
  );
}

/** Results for an explicitly submitted query. A newer query has its own cache key, so stale replies can't replace it. */
export function SearchResults({ query, row }: { query: string; row: (match: Match, className: string, body: ReactNode) => ReactNode }) {
  const search = useQuery({
    queryKey: ["search", query],
    queryFn: ({ signal }) => api<SearchResult>(`/retailers/search?q=${encodeURIComponent(query)}`, undefined, signal),
    enabled: !!query,
  });
  if (!query) return <p className="text-moss">Search by name to see matching retailers.</p>;
  if (search.isFetching) return <Loading label="Searching retailers…" />;
  if (search.isError) return <ErrorNotice error={search.error} onRetry={() => void search.refetch()} title="Search is unavailable" />;
  const matches = search.data?.matches ?? [];
  return (
    <div aria-live="polite">
      {matches.length === 0 ? (
        <div className="card">
          <h2 className="text-lg">No matching retailer</h2>
          <p className="mt-1 text-moss">Nothing matched “{query}”. Check the spelling or try a shorter name.</p>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-moss">{matches.length} {matches.length === 1 ? "match" : "matches"} for “{query}”</p>
          <ul className="space-y-3">
            {matches.map((m) => (
              <li key={m.id}>
                {row(m, "card flex w-full cursor-pointer items-center justify-between gap-4 text-left no-underline transition-shadow hover:shadow-md",
                  <>
                    <span>
                      <span className="block font-display text-lg font-semibold">{m.name}</span>
                      {m.country && <span className="text-sm text-moss">Country: {m.country}</span>}
                    </span>
                    <ChevronRight className="shrink-0 text-sage" aria-hidden />
                  </>,
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
