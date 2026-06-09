import { pgTable, serial, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reactorStatesTable = pgTable("reactor_states", {
  id: serial("id").primaryKey(),
  biomassGl: real("biomass_gl").notNull(),
  pH: real("ph").notNull(),
  cumulativeCO2Mg: real("cumulative_co2_mg").notNull(),
  cumulativeO2Mg: real("cumulative_o2_mg").notNull(),
  ledBrightness: real("led_brightness").notNull().default(80),
  pumpFlowRate: real("pump_flow_rate").notNull().default(60),
  elapsedSeconds: integer("elapsed_seconds").notNull().default(0),
  savedAt: timestamp("saved_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertReactorStateSchema = createInsertSchema(reactorStatesTable).omit({
  id: true,
  savedAt: true,
});
export type InsertReactorState = z.infer<typeof insertReactorStateSchema>;
export type ReactorState = typeof reactorStatesTable.$inferSelect;
