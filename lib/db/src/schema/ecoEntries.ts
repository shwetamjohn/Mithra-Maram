import { pgTable, serial, text, real, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ecoEntriesTable = pgTable("eco_entries", {
  id: serial("id").primaryKey(),
  userName: text("user_name").notNull(),
  rawText: text("raw_text").notNull(),
  totalCO2SavedG: real("total_co2_saved_g").notNull(),
  actions: jsonb("actions").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEcoEntrySchema = createInsertSchema(ecoEntriesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertEcoEntry = z.infer<typeof insertEcoEntrySchema>;
export type EcoEntry = typeof ecoEntriesTable.$inferSelect;
