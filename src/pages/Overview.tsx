import { useState } from "react";
import { Link } from "wouter";
import {
  Leaf,
  Wind,
  Heart,
  QrCode,
  Activity,
  FlaskConical,
  Rocket,
  Building2,
  CheckCircle2,
  ArrowRight,
  Users,
  Cpu,
  Droplets,
  Sparkles,
} from "lucide-react";
import { assetPath, loadJson, saveJson } from "@/lib/storage";
import type { useReactorSimulation } from "@/hooks/useReactorSimulation";

const ADOPTION_KEY = "mithramaram_adoption_v1";

interface AdoptionState {
  adopted: boolean;
  tankName: string;
  guardianName: string;
  adoptedAt: string;
}

const SDGS = [
  { num: "SDG 13", title: "Climate Action", desc: "Indoor CO₂ absorption modeled on photosynthetic algae biology." },
  { num: "SDG 3", title: "Good Health & Well-being", desc: "Visibility into indoor air and nutrient-dense Spirulina." },
  { num: "SDG 2", title: "Zero Hunger", desc: "Spirulina yields roughly 60–70% protein by dry weight." },
  { num: "SDG 12", title: "Responsible Consumption", desc: "Compact, decentralized home-scale cultivation in one room." },
];

const ZARROUK_INGREDIENTS = [
  { name: "Sodium Bicarbonate", role: "Primary inorganic carbon source & alkaline pH buffer" },
  { name: "Sodium Chloride", role: "Ionic balance supporting Spirulina filaments" },
  { name: "Urea", role: "Accessible nitrogen source for protein & chlorophyll" },
  { name: "Magnesium Sulphate", role: "Central magnesium ion for chlorophyll synthesis" },
  { name: "Potassium Sulphate", role: "Essential macronutrient for metabolic growth" },
  { name: "Phosphoric Acid–Ferrous Sulphate Mix", role: "Phosphorus energy transfer & iron trace mix" },
];

const TEAM = [
  "Reya S",
  "Shweta Mary John",
  "Pravin S M",
  "Pauline Rose V",
];

interface OverviewProps {
  sim: ReturnType<typeof useReactorSimulation>;
}

export default function Overview({ sim }: OverviewProps) {
  const [adoption, setAdoption] = useState<AdoptionState>(() =>
    loadJson<AdoptionState>(ADOPTION_KEY, {
      adopted: false,
      tankName: "Tank #01 — Ocean Pearl Prototype",
      guardianName: "",
      adoptedAt: "",
    })
  );
  const [guardianInput, setGuardianInput] = useState(adoption.guardianName);
  const [tankInput, setTankInput] = useState(adoption.tankName);

  function handleAdopt(e: React.FormEvent) {
    e.preventDefault();
    const updated: AdoptionState = {
      adopted: true,
      tankName: tankInput.trim() || "Tank #01 — Ocean Pearl Prototype",
      guardianName: guardianInput.trim() || "Community Guardian",
      adoptedAt: new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };
    setAdoption(updated);
    saveJson(ADOPTION_KEY, updated);
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Hero Banner */}
      <section className="botanical-hero rounded-2xl p-6 sm:p-10 text-white relative overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-3.5 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-emerald-100">
              <Leaf className="w-3.5 h-3.5 text-emerald-300" />
              M &amp; M • Living Bioreactor Prototype
            </div>
            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[54px] leading-[1.06] tracking-tight">
              MithraMaram
            </h1>
            <p className="text-lg sm:text-xl text-emerald-100 font-medium leading-snug">
              Grow Air. Grow Protein. Watch It Happen On Your Phone.
            </p>
            <p className="text-sm sm:text-base text-emerald-50/85 max-w-xl leading-relaxed">
              <em>Mithra</em> (friend) + <em>Maram</em> (tree): a living Spirulina system inside a
              home-sized tank paired with a web app that lets anyone scan a QR code, adopt a tank,
              and follow its growth, CO₂ capture potential, and protein yield.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-white text-[#163b22] px-5 py-2.5 text-sm font-semibold hover:bg-emerald-50 transition-colors"
              >
                <Activity className="w-4 h-4" />
                Open Live Digital Twin
              </Link>
              <Link
                href="/qr-code"
                className="inline-flex items-center gap-2 rounded-lg bg-white/10 border border-white/25 text-white px-5 py-2.5 text-sm font-medium hover:bg-white/20 transition-colors"
              >
                <QrCode className="w-4 h-4" />
                Get Tank QR Code
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-white/20 bg-white/5 backdrop-blur-sm p-2">
              <div className="relative rounded-lg overflow-hidden aspect-[4/5] max-h-[380px] w-full bg-[#0d2415]">
                <img
                  src={assetPath("images/prototype-tank.jpg")}
                  alt="MithraMaram built 30–40L Ocean Pearl aquarium prototype tank with green Spirulina culture and air pump"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4">
                  <p className="text-[10px] font-mono-tech uppercase tracking-[0.16em] text-emerald-300">
                    Actual Built Prototype
                  </p>
                  <p className="text-xs text-white/95 font-medium mt-0.5">
                    Hand-scaled from 500 mL mother culture into an ordinary Ocean Pearl aquarium tank
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Snapshot Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: "Prototype Volume", value: "30–40 L", sub: "Scaled from 500 mL starter" },
          { label: "Protein Content", value: "60–70%", sub: "By dry weight (Spirulina)" },
          { label: "Simulated Biomass", value: `${sim.biomassGl.toFixed(3)} g/L`, sub: `${sim.totalBiomassG.toFixed(1)} g in 40 L twin` },
          { label: "Next Hardware Step", value: "MH-Z19B", sub: "NDIR CO₂ sensor (~₹1.5k–2.5k)" },
        ].map((stat) => (
          <div key={stat.label} className="card-surface p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#526358]">
              {stat.label}
            </p>
            <p className="font-mono-tech text-xl sm:text-2xl font-bold text-[#163b22] mt-1">
              {stat.value}
            </p>
            <p className="text-xs text-[#526358] mt-1">{stat.sub}</p>
          </div>
        ))}
      </section>

      {/* Adopt This Tank */}
      <section className="card-surface overflow-hidden">
        <div className="section-bar flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Heart className="w-3.5 h-3.5 text-emerald-300" />
            Adopt-a-Tank — Like Adopting a Virtual Tree
          </span>
          <span className="text-[10px] font-mono-tech text-emerald-200">
            Scan QR → Open App → Track
          </span>
        </div>
        <div className="p-5 sm:p-6 grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-3">
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[#163b22]">
              No installation, no training — your phone camera is the entire interface.
            </h2>
            <p className="text-sm text-[#526358] leading-relaxed">
              Built for hostel residents, small households, classrooms, and campus communities with
              room for a 30–50 L tank and an LED light. No direct sunlight required. Adopt our
              prototype virtually below to track how a tank compares against one mature tree’s
              annual ~21 kg CO₂ uptake.
            </p>

            {/* Tree Progress */}
            <div className="rounded-lg bg-[#f6f8f5] border border-[#d6e0d8] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#163b22]">
                  Progress toward 1 Mature Tree (~21 kg CO₂/year)
                </span>
                <span className="font-mono-tech font-semibold text-[#29663d]">
                  {sim.treePercent.toFixed(4)}% (sim)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#dce6de] overflow-hidden">
                <div
                  className="h-full bg-[#29663d] rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(2, sim.treePercent)}%` }}
                />
              </div>
              <p className="text-[11px] text-[#526358]">
                Simulated session CO₂ fixed: {(sim.cumulativeCO2Mg / 1000).toFixed(3)} g •
                Simulated O₂ released: {(sim.cumulativeO2Mg / 1000).toFixed(3)} g
              </p>
            </div>
          </div>

          <div className="md:col-span-5">
            {adoption.adopted ? (
              <div className="rounded-xl bg-[#e7f0ea] border border-[#b9d2c0] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#163b22] font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-[#29663d]" />
                  Tank Adopted!
                </div>
                <div>
                  <p className="text-xs text-[#526358]">Tank</p>
                  <p className="font-semibold text-[#163b22] text-sm">{adoption.tankName}</p>
                </div>
                <div className="flex justify-between text-xs border-t border-[#c7dccd] pt-2.5">
                  <div>
                    <p className="text-[#526358]">Guardian</p>
                    <p className="font-medium text-[#163b22]">{adoption.guardianName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[#526358]">Adopted</p>
                    <p className="font-mono-tech text-[#163b22]">{adoption.adoptedAt}</p>
                  </div>
                </div>
                <div className="flex gap-2 pt-1">
                  <Link
                    href="/dashboard"
                    className="flex-1 text-center rounded-lg bg-[#163b22] text-white text-xs font-semibold py-2 hover:bg-[#1f4f2f] transition-colors"
                  >
                    Watch Growth
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...adoption, adopted: false };
                      setAdoption(next);
                      saveJson(ADOPTION_KEY, next);
                    }}
                    className="rounded-lg border border-[#b9d2c0] bg-white text-[#163b22] text-xs font-medium px-3 py-2 hover:bg-[#f6f8f5]"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleAdopt}
                className="rounded-xl bg-[#f6f8f5] border border-[#d6e0d8] p-5 space-y-3"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#163b22]">
                  Claim Your Virtual Tank
                </p>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#526358]">Your Name</label>
                  <input
                    type="text"
                    value={guardianInput}
                    onChange={(e) => setGuardianInput(e.target.value)}
                    placeholder="e.g. Shweta, Hostel Room 204"
                    className="w-full rounded-lg border border-[#c6d4c9] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#29663d]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#526358]">Tank Nickname</label>
                  <input
                    type="text"
                    value={tankInput}
                    onChange={(e) => setTankInput(e.target.value)}
                    className="w-full rounded-lg border border-[#c6d4c9] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#29663d]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#163b22] text-white text-sm font-semibold py-2.5 hover:bg-[#1f4f2f] transition-colors flex items-center justify-center gap-2"
                >
                  Adopt This Tank
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Hardware Concept & Built Prototype */}
      <section className="space-y-4">
        <div className="flex items-end justify-between flex-wrap gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f8364]">
              Hardware Concept
            </p>
            <h2 className="font-serif-display text-3xl text-[#163b22]">
              What We Actually Built — Our Prototype
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-medium text-amber-800">
            <Cpu className="w-3.5 h-3.5" />
            Honest Status: Prototype Functional • Sensors Planned Next
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <figure className="card-surface overflow-hidden">
              <img
                src={assetPath("images/prototype-tank.jpg")}
                alt="Front view of our MithraMaram Ocean Pearl prototype tank"
                className="w-full h-56 sm:h-64 object-cover"
              />
              <figcaption className="p-2.5 text-[11px] text-[#526358]">
                <strong className="text-[#163b22] block">Front View — Our Prototype</strong>
                Aquarium tank with mounted air pump &amp; tubing.
              </figcaption>
            </figure>
            <figure className="card-surface overflow-hidden">
              <img
                src={assetPath("images/prototype-tank-closeup.png")}
                alt="Close-up aeration bubbling inside our MithraMaram Spirulina tank"
                className="w-full h-56 sm:h-64 object-cover"
              />
              <figcaption className="p-2.5 text-[11px] text-[#526358]">
                <strong className="text-[#163b22] block">Aeration Close-Up</strong>
                Continuous bubbling keeps Spirulina circulated in room air.
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7 card-surface p-5 sm:p-6 space-y-5">
            <p className="text-sm text-[#17231b] leading-relaxed">
              We started with <strong>500 mL of Spirulina mother culture</strong> and hand-scaled
              it to <strong>30–40 liters in an ordinary, accessible aquarium tank</strong> — without
              any expensive specialized photobioreactor hardware. We are not claiming citywide
              air or nutrition impact today; we are presenting a working biological mechanism ready
              for an honest 30-day pilot with real before/after numbers.
            </p>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#163b22] mb-2.5 flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-[#4f8364]" />
                Growth Medium — Published Zarrouk’s Formulation
              </h3>
              <div className="grid sm:grid-cols-2 gap-2">
                {ZARROUK_INGREDIENTS.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-lg bg-[#f6f8f5] border border-[#dce6de] px-3 py-2"
                  >
                    <p className="text-xs font-semibold text-[#163b22]">{item.name}</p>
                    <p className="text-[11px] text-[#526358] leading-snug mt-0.5">{item.role}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg bg-[#e7f0ea] border border-[#c3d9ca] p-4 flex items-start gap-3">
              <Droplets className="w-5 h-5 text-[#163b22] flex-shrink-0 mt-0.5" />
              <div className="text-xs text-[#17231b] leading-relaxed">
                <strong className="text-[#163b22]">Next 30-Day Pilot Plan:</strong> Mount a
                low-cost NDIR CO₂ sensor (<strong>MH-Z19B, ~₹1,500–2,500</strong>) inside a sealed
                test chamber, record baseline ppm, run the tank under ordinary room air (~0.04%
                CO₂), measure again, and publish one repeatable measured drop.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Spirulina + Precedent */}
      <section className="grid lg:grid-cols-3 gap-4">
        <div className="card-surface p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#e7f0ea] flex items-center justify-center text-[#163b22]">
            <Wind className="w-5 h-5" />
          </div>
          <h3 className="font-serif-display text-xl text-[#163b22]">
            Same Job as a Tree, Far Less Space
          </h3>
          <p className="text-xs text-[#526358] leading-relaxed">
            A mature tree fixes roughly <strong>21 kg CO₂/year</strong> and needs square meters of
            canopy over years. Spirulina runs the same core photosynthesis in liquid at high density
            while yielding <strong>60–70% protein</strong> by dry weight.
          </p>
        </div>

        <div className="card-surface p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#e7f0ea] flex items-center justify-center text-[#163b22]">
            <Rocket className="w-5 h-5" />
          </div>
          <h3 className="font-serif-display text-xl text-[#163b22]">
            Research &amp; NASA Precedent
          </h3>
          <p className="text-xs text-[#526358] leading-relaxed">
            NASA explored Spirulina for O₂ generation, CO₂ scrub, and primary nutrition in
            bioregenerative life support for Moon/Mars missions. In a 250 L pilot plant with
            10%-CO₂ enriched air, productivity reached <strong>796–950 mg/L/day</strong> (542–1,075
            mg carbon/L/day). Our tank uses ~0.04% room air, so real rates will be lower.
          </p>
        </div>

        <div className="card-surface p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#e7f0ea] flex items-center justify-center text-[#163b22]">
            <Building2 className="w-5 h-5" />
          </div>
          <h3 className="font-serif-display text-xl text-[#163b22]">
            Proven Industrial Scale
          </h3>
          <p className="text-xs text-[#526358] leading-relaxed">
            <strong>Parry Nutraceuticals</strong> started commercial Spirulina in Tamil Nadu in
            1996. <strong>Hainan Island, China</strong> runs massive raceway farms, and 605 m²
            ponds have captured purified coal flue-gas CO₂. One home tank won’t offset a building —
            a thousand tanks in a thousand rooms starts a real conversation.
          </p>
        </div>
      </section>

      {/* SDGs + Team + Feature Links */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 card-surface overflow-hidden">
          <div className="section-bar">UN Sustainable Development Goal Alignment</div>
          <div className="p-5 grid sm:grid-cols-2 gap-3">
            {SDGS.map((sdg) => (
              <div key={sdg.num} className="rounded-lg border border-[#dce6de] bg-[#f6f8f5] p-3.5">
                <span className="inline-block font-mono-tech text-[10px] font-bold bg-[#163b22] text-white px-2 py-0.5 rounded">
                  {sdg.num}
                </span>
                <p className="text-sm font-semibold text-[#163b22] mt-2">{sdg.title}</p>
                <p className="text-xs text-[#526358] mt-0.5 leading-relaxed">{sdg.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="card-surface p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#163b22] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#4f8364]" />
              Explore the Companion App
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { href: "/dashboard", label: "Reactor Dashboard" },
                { href: "/culture-health", label: "Culture Health AI" },
                { href: "/eco-journal", label: "Eco-Impact Log" },
                { href: "/chat", label: "Algae Whisperer" },
                { href: "/harvests", label: "Harvest Register" },
                { href: "/b2b-scaler", label: "B2B Scaler" },
              ].map((nav) => (
                <Link
                  key={nav.href}
                  href={nav.href}
                  className="rounded-lg border border-[#d6e0d8] px-3 py-2 font-medium text-[#163b22] hover:bg-[#e7f0ea] transition-colors flex items-center justify-between"
                >
                  {nav.label}
                  <ArrowRight className="w-3.5 h-3.5 text-[#4f8364]" />
                </Link>
              ))}
            </div>
          </div>

          <div className="card-surface p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#163b22] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#4f8364]" />
              Team M &amp; M
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {TEAM.map((member) => (
                <div
                  key={member}
                  className="rounded-lg bg-[#f6f8f5] border border-[#dce6de] px-3 py-2 text-xs font-medium text-[#163b22]"
                >
                  {member}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
