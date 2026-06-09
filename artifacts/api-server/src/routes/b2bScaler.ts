import { Router } from "express";
import { CalculateB2BScaleBody } from "@workspace/api-zod";

const router = Router();

const WORKSPACE_TYPES = [
  {
    id: "startup",
    name: "Small Startup Office",
    description: "10-20 person tech startup, open-plan office",
    dailyCO2KgPerPerson: 12,
    avgOccupancy: 15,
    floorArea: 200,
  },
  {
    id: "smb",
    name: "Medium Business HQ",
    description: "50-150 employees, 3-story commercial building",
    dailyCO2KgPerPerson: 15,
    avgOccupancy: 80,
    floorArea: 1500,
  },
  {
    id: "corporate",
    name: "5-Story Corporate HQ",
    description: "200-500 employees, premium office tower",
    dailyCO2KgPerPerson: 18,
    avgOccupancy: 300,
    floorArea: 5000,
  },
  {
    id: "campus",
    name: "Tech Campus",
    description: "1000+ employees, multi-building campus with data centers",
    dailyCO2KgPerPerson: 25,
    avgOccupancy: 1200,
    floorArea: 25000,
  },
  {
    id: "university",
    name: "University Building",
    description: "Lecture halls, labs, research facilities",
    dailyCO2KgPerPerson: 8,
    avgOccupancy: 500,
    floorArea: 8000,
  },
  {
    id: "hospital",
    name: "Hospital / Medical Center",
    description: "24/7 operations, high energy consumption",
    dailyCO2KgPerPerson: 40,
    avgOccupancy: 400,
    floorArea: 12000,
  },
];

// One 40L AeroAlgae column sequesters approximately:
// At peak (1.5 g/L): 1.5 * 40 * 0.35 / 365 * 1.83 * 1000 = ~105g CO2/day at full growth
// Realistic average: ~60g CO2/day per column
const CO2_PER_COLUMN_KG_PER_DAY = 0.06; // 60g = 0.06 kg/day
const COST_PER_COLUMN_USD = 2400; // ~$2400 per 40L bioreactor system
const CARBON_CREDIT_VALUE_PER_TON_USD = 50; // $50/tonne CO2

router.get("/b2b-scaler/workspace-types", (_req, res) => {
  res.json(WORKSPACE_TYPES);
});

router.post("/b2b-scaler/calculate", async (req, res) => {
  try {
    const parsed = CalculateB2BScaleBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const { workspaceTypeId, customOccupancy } = parsed.data;
    const workspace = WORKSPACE_TYPES.find((w) => w.id === workspaceTypeId);

    if (!workspace) {
      res.status(404).json({ error: "Workspace type not found" });
      return;
    }

    const occupancy = customOccupancy ?? workspace.avgOccupancy;
    const dailyCO2Kg = workspace.dailyCO2KgPerPerson * occupancy;
    const columnsRequired = Math.ceil(dailyCO2Kg / CO2_PER_COLUMN_KG_PER_DAY);
    const annualCO2OffsetKg = columnsRequired * CO2_PER_COLUMN_KG_PER_DAY * 365;
    const totalInvestmentUsd = columnsRequired * COST_PER_COLUMN_USD;

    // Environmental equivalents
    const carsRemovedEquivalent = annualCO2OffsetKg / 2000; // avg car emits ~2 tonnes/yr
    const treesEquivalent = annualCO2OffsetKg / 21; // avg tree absorbs ~21kg CO2/yr

    // ROI calculation
    const annualCarbonCreditRevenue = (annualCO2OffsetKg / 1000) * CARBON_CREDIT_VALUE_PER_TON_USD;
    const annualBiomassSalesRevenue = columnsRequired * CO2_PER_COLUMN_KG_PER_DAY * 365 / 1.83 * 15; // $15/kg Spirulina
    const annualSavingsUsd = annualCarbonCreditRevenue + annualBiomassSalesRevenue;
    const roiYears = totalInvestmentUsd / annualSavingsUsd;

    res.json({
      workspaceName: workspace.name,
      columnsRequired,
      annualCO2OffsetKg,
      carsRemovedEquivalent: parseFloat(carsRemovedEquivalent.toFixed(1)),
      treesEquivalent: parseFloat(treesEquivalent.toFixed(0)),
      roiYears: parseFloat(roiYears.toFixed(1)),
      annualSavingsUsd: parseFloat(annualSavingsUsd.toFixed(0)),
      totalInvestmentUsd: parseFloat(totalInvestmentUsd.toFixed(0)),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to calculate B2B scale");
    res.status(500).json({ error: "Failed to calculate B2B scale" });
  }
});

export default router;
