import { Link, useSearchParams } from "react-router";

import { SearchForm, SearchResults } from "../components/RetailerSearch";
import { PageHead } from "../components/ui";

export function Retailers() {
  const [params, setParams] = useSearchParams();
  const query = (params.get("q") ?? "").trim().slice(0, 100);
  return (
    <div className="page">
      <PageHead eyebrow="RETAILER EXPLORER" title="Find a retailer.">
        Explore return policies, conditions, fees and price-adjustment information.
      </PageHead>
      <div className="space-y-6">
        <SearchForm key={query} initial={query} onSubmit={(q) => setParams({ q })} />
        <SearchResults
          query={query}
          row={(m, className, body) => (
            <Link to={`/retailers/${m.id}`} state={{ q: query }} className={className}>{body}</Link>
          )}
        />
      </div>
    </div>
  );
}
