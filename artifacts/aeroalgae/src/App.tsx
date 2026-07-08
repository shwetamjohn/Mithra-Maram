import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import EcoJournal from "@/pages/EcoJournal";
import Chat from "@/pages/Chat";
import CultureHealth from "@/pages/CultureHealth";
import B2BScaler from "@/pages/B2BScaler";
import HarvestLog from "@/pages/HarvestLog";
import { useReactorSimulation } from "@/hooks/useReactorSimulation";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 10000 },
  },
});

const NAV_ITEMS = [
  { path: "/", label: "Reactor Dashboard" },
  { path: "/eco-journal", label: "Eco Impact Log" },
  { path: "/chat", label: "Algae Whisperer" },
  { path: "/culture-health", label: "Culture Health" },
  { path: "/harvests", label: "Harvest Register" },
  { path: "/b2b-scaler", label: "B2B Scaler" },
];

function TopBanner() {
  const sim = useReactorSimulation();
  return (
    <div className="bg-[#0f2c59] text-white flex-shrink-0 border-b border-[#1a3a6e]">
      <div className="px-4 md:px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-baseline gap-3 min-w-0">
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-white whitespace-nowrap">
            Mithra Maram
          </span>
          <span className="hidden sm:block text-[9px] tracking-[0.12em] uppercase text-blue-300 truncate">
            Decentralized Biological Carbon Accounting Matrix
          </span>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0 ml-4">
          <span className="text-[9px] tracking-[0.15em] uppercase text-blue-300 font-mono hidden md:block">
            {sim.biomassGl.toFixed(4)} g/L · pH {sim.pH.toFixed(2)}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[9px] tracking-[0.18em] uppercase text-green-300 font-medium">Live</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileNav() {
  const [location] = useLocation();
  return (
    <nav className="flex md:hidden bg-[#0a2245] border-b border-[#1a3a6e] overflow-x-auto no-scrollbar flex-shrink-0">
      {NAV_ITEMS.map(({ path, label }) => {
        const active = location === path;
        return (
          <Link
            key={path}
            href={path}
            className={`px-3 py-2.5 text-[9px] tracking-[0.14em] uppercase font-medium whitespace-nowrap border-b-2 transition-colors flex-shrink-0 ${
              active
                ? "border-white text-white"
                : "border-transparent text-blue-400 hover:text-blue-200"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarNav() {
  const [location] = useLocation();
  const sim = useReactorSimulation();
  return (
    <aside className="hidden md:flex flex-col w-52 bg-[#0f2c59] h-screen sticky top-0 flex-shrink-0 border-r border-[#1a3a6e]">
      <div className="px-4 py-3 border-b border-[#1a3a6e]">
        <p className="text-[9px] tracking-[0.2em] uppercase text-blue-400 font-medium">Module Navigation</p>
      </div>
      <nav className="flex-1 py-1 overflow-y-auto">
        {NAV_ITEMS.map(({ path, label }) => {
          const active = location === path;
          return (
            <Link
              key={path}
              href={path}
              className={`flex items-center px-4 py-2.5 text-[11px] tracking-[0.06em] border-l-2 transition-colors ${
                active
                  ? "border-white bg-white/10 text-white font-semibold"
                  : "border-transparent text-blue-300 hover:bg-white/5 hover:text-white hover:border-blue-400"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-[#1a3a6e] p-4 space-y-2">
        <p className="text-[9px] tracking-[0.2em] uppercase text-blue-400 font-medium">System Status</p>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[9px] tracking-[0.15em] uppercase text-green-300">Simulation Active</span>
        </div>
        <div className="font-mono text-xs text-white">{sim.biomassGl.toFixed(4)} g/L</div>
        <div className="font-mono text-[10px] text-blue-300">pH {sim.pH.toFixed(2)}</div>
        <div className="font-mono text-[10px] text-blue-400">{sim.elapsedSeconds}s uptime</div>
      </div>
    </aside>
  );
}

function AppShell() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TopBanner />
      <MobileNav />
      <div className="flex flex-1 overflow-hidden">
        <SidebarNav />
        <main className="flex-1 overflow-y-auto">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/eco-journal" component={EcoJournal} />
            <Route path="/chat" component={Chat} />
            <Route path="/culture-health" component={CultureHealth} />
            <Route path="/harvests" component={HarvestLog} />
            <Route path="/b2b-scaler" component={B2BScaler} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppShell />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
