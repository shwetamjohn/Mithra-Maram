import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const harvestsTable = pgTable("harvests", {
  id: serial("id").primaryKey(),
  userName: text("user_name").notNull().default("Cultivator"),
  biomassGl: real("biomass_gl").notNull(),
  volumeLHarvested: real("volume_l_harvested").notNull(),
  dryWeightG: real("dry_weight_g").notNull(),
  proteinG: real("protein_g").notNull(),
  phycocyaninMg: real("phycocyanin_mg").notNull(),
  notes: text("notes"),
  harvestedAt: timestamp("harvested_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertHarvestSchema = createInsertSchema(harvestsTable).omit({
  id: true,
  harvestedAt: true,
});
export type InsertHarvest = z.infer<typeof insertHarvestSchema>;
export type Harvest = typeof harvestsTable.$inferSelect;
