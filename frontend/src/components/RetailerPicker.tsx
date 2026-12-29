import { useState } from "react";

import { SearchForm, SearchResults } from "./RetailerSearch";

export interface Picked { id: string; name: string }

export function RetailerPicker({ value, error, onPick, onChange }: {
  value: Picked | null; error?: string; onPick: (r: Picked) => void; onChange: () => void;
}) {
  const [query, setQuery] = useState("");
  if (value) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl bg-pale p-4">
        <p><span className="block text-sm text-moss">Retailer</span><strong>{value.name}</strong></p>
        <button type="button" className="btn-quiet" onClick={onChange}>Change retailer</button>
      </div>
    );
  }
  return (
    <fieldset aria-describedby={error ? "retailer-error" : undefined}>
      <legend className="sr-only">Choose a retailer</legend>
      {/* A div, not a nested form: the wizard is already a form. */}
      <SearchForm nested onSubmit={setQuery} />
      {query && (
        <div className="mt-4">
          <SearchResults
            query={query}
            row={(m, className, body) => (
              <button type="button" className={className} onClick={() => onPick({ id: m.id, name: m.name })}>{body}</button>
            )}
          />
        </div>
      )}
      {error && <p id="retailer-error" role="alert" className="error-text">{error}</p>}
    </fieldset>
  );
}
