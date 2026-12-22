import { Switch, Route, Router, Link, useLocation } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import {
  Home,
  Activity,
  Camera,
  Leaf,
  MessageSquare,
  Wheat,
  Building2,
  QrCode,
} from "lucide-react";
import { useReactorSimulation } from "@/hooks/useReactorSimulation";
import Overview from "@/pages/Overview";
import Dashboard from "@/pages/Dashboard";
import CultureHealth from "@/pages/CultureHealth";
import EcoJournal from "@/pages/EcoJournal";
import Chat from "@/pages/Chat";
import HarvestLog from "@/pages/HarvestLog";
import B2BScaler from "@/pages/B2BScaler";
import QRCodePage from "@/pages/QRCodePage";

const NAV_ITEMS = [
  { path: "/", label: "Overview", icon: Home },
  { path: "/dashboard", label: "Reactor Twin", icon: Activity },
  { path: "/culture-health", label: "Culture Health", icon: Camera },
  { path: "/eco-journal", label: "Eco-Impact Log", icon: Leaf },
  { path: "/chat", label: "Algae Whisperer", icon: MessageSquare },
  { path: "/harvests", label: "Harvest Register", icon: Wheat },
  { path: "/b2b-scaler", label: "Tank Scaler", icon: Building2 },
  { path: "/qr-code", label: "Tank QR Code", icon: QrCode },
];

function Shell() {
  const [location] = useLocation();
  const sim = useReactorSimulation();

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f8f5] text-[#17231b]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#102b19] text-white border-b border-white/10">
        <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-[#2e7346] flex items-center justify-center flex-shrink-0">
              <Leaf className="w-4 h-4 text-emerald-100" />
            </span>
            <div className="min-w-0">
              <span className="font-serif-display text-lg leading-none block">MithraMaram</span>
              <span className="hidden sm:block text-[9px] tracking-[0.16em] uppercase text-emerald-200/80">
                Grow Air • Grow Protein
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline font-mono-tech text-[11px] text-emerald-200/90">
              {sim.biomassGl.toFixed(4)} g/L · pH {sim.pH.toFixed(2)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[10px] font-semibold tracking-[0.1em] uppercase text-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Sim Active
            </span>
          </div>
        </div>

        {/* Mobile Nav */}
        <nav className="flex lg:hidden overflow-x-auto no-scrollbar border-t border-white/10 bg-[#163b22]">
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
            const active = location === path;
            return (
              <Link
                key={path}
                href={path}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 text-[11px] font-medium whitespace-nowrap border-b-2 transition-colors flex-shrink-0 ${
                  active
                    ? "border-emerald-300 text-white bg-white/10"
                    : "border-transparent text-emerald-100/75 hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Link>
            );
          })}
        </nav>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 bg-[#163b22] text-emerald-50 border-r border-white/10 sticky top-14 h-[calc(100vh-3.5rem)] flex-shrink-0">
          <div className="px-4 py-3 border-b border-white/10">
            <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-emerald-300/80">
              Navigation
            </p>
          </div>
          <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
              const active = location === path;
              return (
                <Link
                  key={path}
                  href={path}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-white/15 text-white font-semibold"
                      : "text-emerald-100/80 hover:bg-white/8 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/10 bg-[#102b19]/50 space-y-1.5 text-xs">
            <p className="text-[10px] uppercase tracking-[0.16em] text-emerald-300/80 font-semibold">
              40 L Digital Twin
            </p>
            <p className="font-mono-tech text-white font-semibold">
              {sim.biomassGl.toFixed(4)} g/L
            </p>
            <p className="font-mono-tech text-emerald-200/80">pH {sim.pH.toFixed(2)}</p>
            <p className="text-[10px] text-emerald-200/60 leading-snug pt-1">
              Simulated telemetry • MH-Z19B CO₂ sensor planned next
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-6">
          <div className="max-w-5xl mx-auto">
            <Switch>
              <Route path="/">{() => <Overview sim={sim} />}</Route>
              <Route path="/dashboard">{() => <Dashboard sim={sim} />}</Route>
              <Route path="/culture-health" component={CultureHealth} />
              <Route path="/eco-journal" component={EcoJournal} />
              <Route path="/chat">{() => <Chat sim={sim} />}</Route>
              <Route path="/harvests">{() => <HarvestLog sim={sim} />}</Route>
              <Route path="/b2b-scaler" component={B2BScaler} />
              <Route path="/qr-code" component={QRCodePage} />
              <Route>{() => <Overview sim={sim} />}</Route>
            </Switch>
          </div>

          <footer className="max-w-5xl mx-auto border-t border-[#d6e0d8] py-5 mt-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526358]">
            <span>
              <strong>MithraMaram</strong> (M &amp; M) — Reya S · Shweta Mary John · Pravin S M · Pauline Rose V
            </span>
            <a
              href="https://github.com/shwetamjohn/Mithra-Maram"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#163b22] underline underline-offset-2"
            >
              github.com/shwetamjohn/Mithra-Maram
            </a>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router hook={useHashLocation}>
      <Shell />
    </Router>
  );
}
