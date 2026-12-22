import { useState } from "react";

interface FacilityOption {
  id: string;
  name: string;
  description: string;
  occupancy: string;
  annualCO2Kg: number;
}

const FACILITIES: FacilityOption[] = [
  {
    id: "home",
    name: "Home Kitchen / Flat",
    description: "Small household windowsills or kitchen corner with LED lighting.",
    occupancy: "2–4 residents",
    annualCO2Kg: 350,
  },
  {
    id: "hostel",
    name: "Hostel Common Room",
    description: "Shared student lounge or corridor — primary target for our 30-day pilot.",
    occupancy: "30–50 students",
    annualCO2Kg: 2800,
  },
  {
    id: "classroom",
    name: "College Classroom / Lab",
    description: "Indoor lecture space doubling as a live sustainability teaching tool.",
    occupancy: "40–60 students",
    annualCO2Kg: 4200,
  },
  {
    id: "office",
    name: "Small Office Floor",
    description: "Open-plan workspace seeking visible ESG initiatives and biophilic design.",
    occupancy: "25–40 staff",
    annualCO2Kg: 8400,
  },
  {
    id: "campus",
    name: "Campus Wing (Pilot Network)",
    description: "Distributed network of home-scale tanks across a college department.",
    occupancy: "200+ people",
    annualCO2Kg: 21000,
  },
];

// Conservative planning estimate per 40L ambient-air unit (modeled)
const EST_CO2_KG_PER_TANK_YEAR = 18;
const EST_UNIT_COST_INR = 4500;
const EST_DRY_BIOMASS_KG_YEAR = 9.8;

export default function B2BScaler() {
  const [selectedId, setSelectedId] = useState<string>("hostel");
  const selected = FACILITIES.find((f) => f.id === selectedId) ?? FACILITIES[0];

  const tanksRequired = Math.max(1, Math.ceil(selected.annualCO2Kg / EST_CO2_KG_PER_TANK_YEAR));
  const matureTreesEq = Math.round(selected.annualCO2Kg / 21);
  const carsRemovedEq = selected.annualCO2Kg / 4600;
  const estAnnualBiomassKg = tanksRequired * EST_DRY_BIOMASS_KG_YEAR;
  const estCostInr = tanksRequired * EST_UNIT_COST_INR;

  return (
    <div className="space-y-5 max-w-4xl pb-10">
      <div className="border-b border-[#d6e0d8] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f8364]">
          Network Modeling Tool
        </p>
        <h1 className="font-serif-display text-3xl text-[#163b22]">
          Distributed Tank Scaler
        </h1>
        <p className="text-xs text-[#526358] mt-1">
          “One tank won’t offset a building. A thousand tanks in a thousand homes is a different conversation.”
          These are illustrative planning estimates pending measured MH-Z19B sensor data.
        </p>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="section-bar">Select Realistic Install Space</div>
        <div className="divide-y divide-[#eef3ef]">
          {FACILITIES.map((f) => {
            const active = f.id === selectedId;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedId(f.id)}
                className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-4 transition-colors ${
                  active ? "bg-[#e7f0ea] border-l-4 border-l-[#163b22]" : "hover:bg-[#f6f8f5]"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-[#163b22]">{f.name}</p>
                  <p className="text-xs text-[#526358]">{f.description}</p>
                </div>
                <span className="font-mono-tech text-xs text-[#526358] whitespace-nowrap">
                  {f.occupancy}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="section-bar">Illustrative Projection — {selected.name}</div>
        <div className="p-6 flex flex-col sm:flex-row sm:items-baseline gap-3 border-b border-[#e5ece7]">
          <span className="font-mono-tech text-5xl font-bold text-[#163b22]">
            {tanksRequired.toLocaleString()}
          </span>
          <div>
            <p className="text-sm font-semibold text-[#163b22]">
              40 L MithraMaram Tanks (Estimated Equivalent)
            </p>
            <p className="text-xs text-[#526358]">
              Modeled against ~{(selected.annualCO2Kg / 1000).toFixed(2)} tonnes CO₂/year indoor baseline
            </p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#eef3ef]">
          <div className="p-4">
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#526358]">Mature Trees Eq.</p>
            <p className="font-mono-tech text-xl font-bold text-[#163b22] mt-1">
              {matureTreesEq.toLocaleString()}
            </p>
          </div>
          <div className="p-4">
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#526358]">Passenger Cars Eq.</p>
            <p className="font-mono-tech text-xl font-bold text-[#163b22] mt-1">
              {carsRemovedEq.toFixed(2)}
            </p>
          </div>
          <div className="p-4">
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#526358]">Est. Dry Biomass/yr</p>
            <p className="font-mono-tech text-xl font-bold text-[#29663d] mt-1">
              {estAnnualBiomassKg.toFixed(0)} kg
            </p>
          </div>
          <div className="p-4">
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#526358]">Indicative Build Cost</p>
            <p className="font-mono-tech text-xl font-bold text-[#163b22] mt-1">
              ₹{estCostInr.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="section-bar flex items-center justify-between">
          <span>Unit Array Preview</span>
          <span className="font-mono-tech text-emerald-200 text-[10px]">
            {Math.min(tanksRequired, 120)} shown of {tanksRequired.toLocaleString()}
          </span>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: Math.min(tanksRequired, 120) }).map((_, i) => (
              <div
                key={i}
                className="w-3.5 h-6 rounded-sm bg-[#29663d] border border-[#163b22]/30"
                title="1 MithraMaram 40L unit"
              />
            ))}
            {tanksRequired > 120 && (
              <span className="h-6 px-2.5 inline-flex items-center rounded border border-dashed border-[#90b89e] text-xs font-mono-tech text-[#526358]">
                +{(tanksRequired - 120).toLocaleString()} more
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#526358]">
            Assumptions: illustrative 18 kg CO₂/year/tank, ₹4,500 DIY aquarium+pump+LED unit estimate.
            Real-world performance will be updated after our sealed-chamber MH-Z19B test.
          </p>
        </div>
      </div>
    </div>
  );
}
