import { Compass } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, Outlet, useLocation } from "react-router";

const TITLES: [string, string][] = [
  ["/retailers", "Retailers"], ["/eligibility", "Return eligibility"], ["/price-adjustment", "Price adjustment"],
  ["/history", "My Activity"], ["/about", "About & Data Sources"], ["/developer", "Developer Lab"],
];

export function Layout() {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const title = TITLES.find(([path]) => pathname.startsWith(path))?.[1];
    document.title = title ? `${title} · PolicyPilot` : "PolicyPilot";
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2">Skip to content</a>
      <header className="border-b border-line bg-chalk">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-3 sm:px-6 lg:px-12">
          <Link to="/" className="flex min-h-11 items-center gap-2 font-display text-xl font-semibold no-underline">
            <span className="grid size-9 place-items-center rounded-[14px_14px_14px_4px] bg-sage text-white">
              <Compass size={20} aria-hidden />
            </span>
            PolicyPilot
          </Link>
          <Link to="/history" className="btn-quiet">My Activity</Link>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1} className="flex-1">
        <div key={pathname} className="enter"><Outlet /></div>
      </main>
      <footer className="border-t border-line bg-pale">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-5 py-8 text-sm sm:px-6 lg:px-12">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            <Link className="link py-2" to="/about">About &amp; Data Sources</Link>
            <Link className="link py-2" to="/developer/mcp-lab">Developer Lab</Link>
          </nav>
          <p>PolicyPilot is an independent demonstration project. It is not affiliated with or endorsed by Pricemend or any retailer.</p>
        </div>
      </footer>
    </div>
  );
}
