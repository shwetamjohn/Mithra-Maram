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
import { Activity, Leaf, MessageCircle, Camera, Building2, FlaskConical } from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 10000 },
  },
});

const NAV_ITEMS = [
  { path: "/", label: "Dashboard", icon: Activity },
  { path: "/eco-journal", label: "Eco Log", icon: Leaf },
  { path: "/chat", label: "Whisperer", icon: MessageCircle },
  { path: "/culture-health", label: "Health", icon: Camera },
  { path: "/harvests", label: "Harvests", icon: FlaskConical },
  { path: "/b2b-scaler", label: "B2B Scale", icon: Building2 },
];

function BottomNav() {
  const [location] = useLocation();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur border-t border-border">
      <div className="flex items-stretch max-w-2xl mx-auto">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const active = location === path;
          return (
            <Link
              key={path}
              href={path}
              className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-colors ${active ? "text-emerald-400" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Icon className={`h-5 w-5 ${active ? "text-emerald-400" : ""}`} />
              <span className="text-[9px] uppercase tracking-wider leading-none">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function SidebarNav() {
  const [location] = useLocation();
  return (
    <aside className="hidden md:flex flex-col w-52 border-r border-border bg-sidebar h-screen sticky top-0 p-4 gap-1 flex-shrink-0">
      <div className="mb-4 px-2">
        <div className="text-sm font-bold text-primary tracking-tight">Mithra Maram</div>
        <div className="text-xs text-muted-foreground">Digital Twin Platform</div>
      </div>
      {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
        const active = location === path;
        return (
          <Link
            key={path}
            href={path}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${active ? "bg-emerald-950/50 text-emerald-400 border border-emerald-500/20" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
      <div className="mt-auto pt-4 border-t border-border">
        <LiveIndicator />
      </div>
    </aside>
  );
}

function LiveIndicator() {
  const sim = useReactorSimulation();
  return (
    <div className="px-3 py-2 rounded-lg bg-muted/50 space-y-1">
      <div className="flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span className="text-xs text-primary font-mono font-medium">SIMULATION LIVE</span>
      </div>
      <div className="text-xs text-muted-foreground font-mono">
        {sim.biomassGl.toFixed(4)} g/L
      </div>
      <div className="text-xs text-muted-foreground font-mono">
        pH {sim.pH.toFixed(2)}
      </div>
    </div>
  );
}

function AppShell() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <SidebarNav />
      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto">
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
      <BottomNav />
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
