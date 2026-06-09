import { Router } from "express";
import { db, reactorStatesTable } from "@workspace/db";
import { desc, sql } from "drizzle-orm";
import { SaveReactorStateBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

router.get("/reactor/summary", async (req, res) => {
  try {
    const states = await db
      .select()
      .from(reactorStatesTable)
      .orderBy(desc(reactorStatesTable.savedAt))
      .limit(1000);

    if (states.length === 0) {
      res.json({
        totalCO2SequesteredMg: 0,
        totalO2ReleasedMg: 0,
        peakBiomassGl: 0,
        uptimeSeconds: 0,
        sessionCount: 0,
      });
      return;
    }

    const latest = states[0];
    const peakBiomassGl = Math.max(...states.map((s) => s.biomassGl));
    const totalUptime = states.reduce((acc, s) => Math.max(acc, s.elapsedSeconds), 0);

    res.json({
      totalCO2SequesteredMg: latest.cumulativeCO2Mg,
      totalO2ReleasedMg: latest.cumulativeO2Mg,
      peakBiomassGl,
      uptimeSeconds: totalUptime,
      sessionCount: states.length,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get reactor summary");
    res.status(500).json({ error: "Failed to get reactor summary" });
  }
});

router.get("/reactor/state", async (req, res) => {
  try {
    const states = await db
      .select()
      .from(reactorStatesTable)
      .orderBy(desc(reactorStatesTable.savedAt))
      .limit(1);

    if (states.length === 0) {
      res.status(404).json({ error: "No saved state found" });
      return;
    }

    const s = states[0];
    res.json({
      id: s.id,
      biomassGl: s.biomassGl,
      pH: s.pH,
      cumulativeCO2Mg: s.cumulativeCO2Mg,
      cumulativeO2Mg: s.cumulativeO2Mg,
      ledBrightness: s.ledBrightness,
      pumpFlowRate: s.pumpFlowRate,
      elapsedSeconds: s.elapsedSeconds,
      savedAt: s.savedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get reactor state");
    res.status(500).json({ error: "Failed to get reactor state" });
  }
});

router.post("/reactor/state", async (req, res) => {
  try {
    const parsed = SaveReactorStateBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const { biomassGl, pH, cumulativeCO2Mg, cumulativeO2Mg, ledBrightness, pumpFlowRate, elapsedSeconds } = parsed.data;

    const [saved] = await db
      .insert(reactorStatesTable)
      .values({ biomassGl, pH, cumulativeCO2Mg, cumulativeO2Mg, ledBrightness, pumpFlowRate, elapsedSeconds })
      .returning();

    res.json({
      id: saved.id,
      biomassGl: saved.biomassGl,
      pH: saved.pH,
      cumulativeCO2Mg: saved.cumulativeCO2Mg,
      cumulativeO2Mg: saved.cumulativeO2Mg,
      ledBrightness: saved.ledBrightness,
      pumpFlowRate: saved.pumpFlowRate,
      elapsedSeconds: saved.elapsedSeconds,
      savedAt: saved.savedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to save reactor state");
    res.status(500).json({ error: "Failed to save reactor state" });
  }
});

export default router;
