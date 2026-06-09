import { Router } from "express";
import { db, ecoEntriesTable } from "@workspace/db";
import { desc, eq, sum } from "drizzle-orm";
import { AnalyzeEcoTextBody, CreateEcoEntryBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

// NLP parser - keyword-based eco action detection
function parseEcoText(text: string) {
  const lower = text.toLowerCase();
  const actions: Array<{
    type: string;
    description: string;
    co2SavedG: number;
    quantity: number;
  }> = [];

  // Public transit: 200g CO2 per km
  const transitMatch = lower.match(/(?:subway|metro|bus|train|transit|public.?transport)[^.]*?(\d+(?:\.\d+)?)\s*km/);
  if (transitMatch) {
    const km = parseFloat(transitMatch[1]);
    actions.push({ type: "transit", description: `Took public transit for ${km}km`, co2SavedG: 200 * km, quantity: km });
  } else if (/subway|metro|bus|train|transit|public.?transport/.test(lower)) {
    actions.push({ type: "transit", description: "Took public transit", co2SavedG: 200 * 5, quantity: 5 });
  }

  // Biking or walking: 50g CO2 per km
  const bikeMatch = lower.match(/(?:bike|cycl|walk|walked|cycling)[^.]*?(\d+(?:\.\d+)?)\s*km/);
  if (bikeMatch) {
    const km = parseFloat(bikeMatch[1]);
    actions.push({ type: "transit", description: `Walked/biked ${km}km`, co2SavedG: 50 * km, quantity: km });
  } else if (/\b(?:bike|cycl|walked|cycling)\b/.test(lower)) {
    actions.push({ type: "transit", description: "Walked or biked", co2SavedG: 50 * 3, quantity: 3 });
  }

  // Recycling: 90g per can/bottle/unit
  const recycleMatch = lower.match(/recycl[^.]*?(\d+)\s*(?:can|bottle|unit|item)/);
  if (recycleMatch) {
    const qty = parseInt(recycleMatch[1]);
    actions.push({ type: "recycling", description: `Recycled ${qty} items`, co2SavedG: 90 * qty, quantity: qty });
  } else if (/recycl/.test(lower)) {
    actions.push({ type: "recycling", description: "Recycled items", co2SavedG: 90 * 3, quantity: 3 });
  }

  // Plant-based meal: 1200g CO2
  const mealMatch = lower.match(/(\d+)\s*(?:plant.?based|vegan|vegetarian)/);
  if (mealMatch) {
    const qty = parseInt(mealMatch[1]);
    actions.push({ type: "diet", description: `${qty} plant-based meal(s)`, co2SavedG: 1200 * qty, quantity: qty });
  } else if (/plant.?based|vegan|vegetarian|salad/.test(lower)) {
    actions.push({ type: "diet", description: "Plant-based meal", co2SavedG: 1200, quantity: 1 });
  }

  // Energy saving: 100g per action
  if (/energy.?sav|led light|turned off|unplug|thermostat/.test(lower)) {
    actions.push({ type: "energy", description: "Energy-saving action", co2SavedG: 100, quantity: 1 });
  }

  // If no actions detected, add a generic entry
  if (actions.length === 0) {
    actions.push({ type: "other", description: "Eco-conscious action", co2SavedG: 50, quantity: 1 });
  }

  const totalCO2SavedG = actions.reduce((acc, a) => acc + a.co2SavedG, 0);
  const indoorTrees = totalCO2SavedG / 600;
  const carKmAvoided = totalCO2SavedG / 200;
  const smartphoneCharges = totalCO2SavedG / 10;

  const congratsMessage = totalCO2SavedG >= 3000
    ? `Incredible! Today you saved ${totalCO2SavedG.toFixed(0)}g of CO2 — matching the work of ${indoorTrees.toFixed(1)} indoor trees!`
    : totalCO2SavedG >= 1000
    ? `Great work! You saved ${totalCO2SavedG.toFixed(0)}g of CO2 — equivalent to taking your car off the road for ${carKmAvoided.toFixed(1)}km!`
    : `Nice contribution! You saved ${totalCO2SavedG.toFixed(0)}g of CO2 — like charging ${smartphoneCharges.toFixed(0)} smartphones with clean energy!`;

  return {
    actions,
    totalCO2SavedG,
    congratsMessage,
    equivalents: { indoorTrees, carKmAvoided, smartphoneCharges },
  };
}

router.post("/eco-journal/analyze", async (req, res) => {
  try {
    const parsed = AnalyzeEcoTextBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const result = parseEcoText(parsed.data.text);
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to analyze eco text");
    res.status(500).json({ error: "Failed to analyze eco text" });
  }
});

router.get("/eco-journal/entries", async (req, res) => {
  try {
    const entries = await db
      .select()
      .from(ecoEntriesTable)
      .orderBy(desc(ecoEntriesTable.createdAt))
      .limit(50);

    res.json(
      entries.map((e) => ({
        id: e.id,
        userName: e.userName,
        rawText: e.rawText,
        totalCO2SavedG: e.totalCO2SavedG,
        actions: e.actions,
        createdAt: e.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list eco entries");
    res.status(500).json({ error: "Failed to list eco entries" });
  }
});

router.post("/eco-journal/entries", async (req, res) => {
  try {
    const parsed = CreateEcoEntryBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const [entry] = await db
      .insert(ecoEntriesTable)
      .values({
        userName: parsed.data.userName,
        rawText: parsed.data.rawText,
        totalCO2SavedG: parsed.data.totalCO2SavedG,
        actions: parsed.data.actions,
      })
      .returning();

    res.status(201).json({
      id: entry.id,
      userName: entry.userName,
      rawText: entry.rawText,
      totalCO2SavedG: entry.totalCO2SavedG,
      actions: entry.actions,
      createdAt: entry.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create eco entry");
    res.status(500).json({ error: "Failed to create eco entry" });
  }
});

router.get("/eco-journal/leaderboard", async (req, res) => {
  try {
    const entries = await db.select().from(ecoEntriesTable);

    // Group by user and aggregate
    const userMap = new Map<string, { totalCO2SavedG: number; entryCount: number }>();
    for (const e of entries) {
      const existing = userMap.get(e.userName) ?? { totalCO2SavedG: 0, entryCount: 0 };
      userMap.set(e.userName, {
        totalCO2SavedG: existing.totalCO2SavedG + e.totalCO2SavedG,
        entryCount: existing.entryCount + 1,
      });
    }

    const leaderboard = Array.from(userMap.entries())
      .map(([userName, stats]) => ({ userName, ...stats }))
      .sort((a, b) => b.totalCO2SavedG - a.totalCO2SavedG)
      .slice(0, 20)
      .map((entry, i) => ({ rank: i + 1, ...entry }));

    res.json(leaderboard);
  } catch (err) {
    req.log.error({ err }, "Failed to get leaderboard");
    res.status(500).json({ error: "Failed to get leaderboard" });
  }
});

export default router;
