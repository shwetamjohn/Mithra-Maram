import { Router } from "express";
import { db, harvestsTable } from "@workspace/db";
import { desc, sum, avg, count } from "drizzle-orm";

const router = Router();

// Spirulina yield constants
const DRY_WEIGHT_EFFICIENCY = 0.92; // 92% moisture removal efficiency
const PROTEIN_FRACTION = 0.65;      // ~65% protein by dry weight
const PHYCOCYANIN_FRACTION = 0.15;  // ~15% phycocyanin by dry weight (mg/g)

router.get("/harvests", async (req, res) => {
  try {
    const records = await db
      .select()
      .from(harvestsTable)
      .orderBy(desc(harvestsTable.harvestedAt))
      .limit(50);

    res.json(
      records.map((r) => ({
        id: r.id,
        userName: r.userName,
        biomassGl: r.biomassGl,
        volumeLHarvested: r.volumeLHarvested,
        dryWeightG: r.dryWeightG,
        proteinG: r.proteinG,
        phycocyaninMg: r.phycocyaninMg,
        notes: r.notes,
        harvestedAt: r.harvestedAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list harvests");
    res.status(500).json({ error: "Failed to list harvests" });
  }
});

router.post("/harvests", async (req, res) => {
  try {
    const { userName = "Cultivator", biomassGl, volumeLHarvested, notes } = req.body;

    if (typeof biomassGl !== "number" || typeof volumeLHarvested !== "number") {
      res.status(400).json({ error: "biomassGl and volumeLHarvested are required numbers" });
      return;
    }

    // Calculate derived nutritional values
    const rawBiomassG = biomassGl * volumeLHarvested;
    const dryWeightG = rawBiomassG * DRY_WEIGHT_EFFICIENCY;
    const proteinG = dryWeightG * PROTEIN_FRACTION;
    const phycocyaninMg = dryWeightG * PHYCOCYANIN_FRACTION * 1000; // convert g → mg

    const [record] = await db
      .insert(harvestsTable)
      .values({
        userName,
        biomassGl,
        volumeLHarvested,
        dryWeightG,
        proteinG,
        phycocyaninMg,
        notes: notes ?? null,
      })
      .returning();

    res.status(201).json({
      id: record.id,
      userName: record.userName,
      biomassGl: record.biomassGl,
      volumeLHarvested: record.volumeLHarvested,
      dryWeightG: record.dryWeightG,
      proteinG: record.proteinG,
      phycocyaninMg: record.phycocyaninMg,
      notes: record.notes,
      harvestedAt: record.harvestedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to log harvest");
    res.status(500).json({ error: "Failed to log harvest" });
  }
});

router.get("/harvests/stats", async (req, res) => {
  try {
    const [stats] = await db
      .select({
        totalHarvests: count(),
        totalDryWeightG: sum(harvestsTable.dryWeightG),
        totalProteinG: sum(harvestsTable.proteinG),
        totalPhycocyaninMg: sum(harvestsTable.phycocyaninMg),
        avgBiomassGl: avg(harvestsTable.biomassGl),
      })
      .from(harvestsTable);

    res.json({
      totalHarvests: Number(stats.totalHarvests ?? 0),
      totalDryWeightG: Number(stats.totalDryWeightG ?? 0),
      totalProteinG: Number(stats.totalProteinG ?? 0),
      totalPhycocyaninMg: Number(stats.totalPhycocyaninMg ?? 0),
      avgBiomassGl: Number(stats.avgBiomassGl ?? 0),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get harvest stats");
    res.status(500).json({ error: "Failed to get harvest stats" });
  }
});

export default router;
