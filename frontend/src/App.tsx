import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Link, Route, Routes } from "react-router";

import { Layout } from "./components/Layout";
import { About } from "./pages/About";
import { Activity } from "./pages/Activity";
import { EligibilityCheck, EligibilityResults } from "./pages/Eligibility";
import { McpLab } from "./pages/McpLab";
import { Overview } from "./pages/Overview";
import { PriceCheck, PriceResults } from "./pages/PriceAdjustment";
import { RetailerDetail } from "./pages/RetailerDetail";
import { Retailers } from "./pages/Retailers";

// Memory only, and short-lived: no provider data is persisted. No automatic retries (metered API).
const client = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60_000, retry: false, refetchOnWindowFocus: false } },
});

function NotFound() {
  return (
    <div className="page">
      <h1>Page not found.</h1>
      <p className="lede"><Link className="link" to="/">Return to the overview</Link></p>
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Overview />} />
            <Route path="retailers" element={<Retailers />} />
            <Route path="retailers/:retailerId" element={<RetailerDetail />} />
            <Route path="eligibility" element={<EligibilityCheck />} />
            <Route path="eligibility/results" element={<EligibilityResults />} />
            <Route path="price-adjustment" element={<PriceCheck />} />
            <Route path="price-adjustment/results" element={<PriceResults />} />
            <Route path="history" element={<Activity />} />
            <Route path="about" element={<About />} />
            <Route path="developer/mcp-lab" element={<McpLab />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
