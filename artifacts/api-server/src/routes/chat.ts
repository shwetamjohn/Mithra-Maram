import { Router } from "express";
import { db, chatMessagesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { SendChatMessageBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

// Algae Whisperer - witty bioprocess engineer AI responses
function generateAlgaeWhispererResponse(message: string, context: {
  biomassGl: number;
  pH: number;
  cumulativeCO2Mg: number;
  ledBrightness: number;
  pumpFlowRate: number;
  elapsedSeconds: number;
}): string {
  const lower = message.toLowerCase();
  const { biomassGl, pH, cumulativeCO2Mg, ledBrightness, pumpFlowRate, elapsedSeconds } = context;
  const hours = (elapsedSeconds / 3600).toFixed(1);
  const co2Grams = (cumulativeCO2Mg / 1000).toFixed(2);
  const phStatus = pH <= 10.5 ? "optimal" : "elevated";

  // Health check queries
  if (/health|healthy|ok\?|doing|status|how is/.test(lower)) {
    if (pH <= 10.5) {
      return `Looking great! Your bioreactor is thriving. Biomass density is at ${biomassGl.toFixed(3)} g/L with pH holding steady at ${pH.toFixed(2)} — right in the sweet spot for Spirulina. Your sodium bicarbonate buffer is doing its job perfectly, sequestering CO2 as fast as those cells can photosynthesize. Keep the LEDs bright and the party rolling!`;
    } else {
      return `Warning lights are flashing on my end. pH has climbed to ${pH.toFixed(2)}, which means the bicarbonate buffer is getting depleted. Spirulina cells start getting stressed above 10.5 — I'd recommend adding a small dose of sodium bicarbonate or NaHCO3 to re-buffer. Also, consider throttling LED brightness slightly to reduce photosynthetic drive. Act now before lysis becomes a real risk.`;
    }
  }

  // pH queries
  if (/ph|alkalin|acid|buffer/.test(lower)) {
    return `Current pH is ${pH.toFixed(2)} — that's ${phStatus}. In a Spirulina culture, pH rises as CO2 is consumed during photosynthesis, which depletes your bicarbonate buffer. At pH 9.2-10.5 we're golden; above 10.5 the cells start getting lysed by the alkalinity. We've sequestered ${co2Grams}g of CO2 total so far. Want to know how to stabilize the buffer?`;
  }

  // CO2 queries
  if (/co2|carbon|sequester|capture/.test(lower)) {
    return `Outstanding question! We've captured ${co2Grams}g of CO2 in ${hours} hours of operation. That's because Spirulina fixes exactly 1.83g of CO2 per gram of dry biomass produced — a remarkably efficient carbon sink. At current biomass density of ${biomassGl.toFixed(3)} g/L across our 40L tank, you're looking at approximately ${(biomassGl * 40 * 0.00023 * 1000).toFixed(2)}mg of CO2 being fixed every second. Climate action, one bubble at a time.`;
  }

  // Growth queries
  if (/grow|biomass|density|culture/.test(lower)) {
    return `Biomass density is currently at ${biomassGl.toFixed(4)} g/L (max capacity 1.5 g/L). We're following classic logistic growth — fast initial exponential phase, then asymptotic approach to the carrying capacity. With LED brightness at ${ledBrightness}% and pump flow at ${pumpFlowRate}%, your light-to-biomass conversion is ${(ledBrightness * 0.35 / 100).toFixed(3)} g/L/day effective. Harvest when you hit 80% capacity for maximum yield!`;
  }

  // LED queries
  if (/led|light|bright|photosynthes/.test(lower)) {
    return `LED brightness is at ${ledBrightness}%. Spirulina is a photolithotroph — it runs entirely on light energy. At this brightness level, photosynthesis is ${ledBrightness >= 80 ? "highly efficient" : ledBrightness >= 50 ? "moderately paced" : "somewhat limited"}. Pro tip: avoid light saturation above 95% — the cells actually exhibit photoinhibition and waste energy as heat. The sweet spot for maximum growth is 75-90% intensity.`;
  }

  // Pump/flow queries
  if (/pump|flow|mix|agit|airlift/.test(lower)) {
    return `Pump flow rate is at ${pumpFlowRate}%. In a vertical airlift loop bioreactor, the pump creates the circulation that keeps cells in suspension and ensures uniform light exposure. Too low (<40%) and you get stratification — cells sink and die. Too high (>95%) and shear stress can physically damage the filaments. ${pumpFlowRate >= 50 ? "Current flow looks healthy for good mixing without cell damage." : "Consider increasing flow rate to improve mixing and prevent settling."}`;
  }

  // Harvest queries
  if (/harvest|collect|extract|separate/.test(lower)) {
    return `Spirulina is typically harvested at 80-90% of carrying capacity (1.2-1.35 g/L). Currently at ${biomassGl.toFixed(3)} g/L — ${biomassGl >= 1.2 ? "you're approaching harvest time!" : `still ${((1.2 - biomassGl) / 1.2 * 100).toFixed(0)}% away from optimal harvest density.`} For a 40L tank, you'd filter through a fine mesh (50-100 micron), wash with clean water, and press-dry or freeze-dry to get approximately ${(biomassGl * 40 * 0.8).toFixed(1)}g of dry Spirulina powder. That's about ${(biomassGl * 40 * 0.8 * 3.57).toFixed(0)} kcal of nutrition!`;
  }

  // General / fallback
  const responses = [
    `Interesting question! With biomass at ${biomassGl.toFixed(3)} g/L and pH at ${pH.toFixed(2)}, the reactor is running ${phStatus}. Spirulina is a fascinating extremophile — it thrives in conditions that would kill most organisms. What else would you like to know about the culture?`,
    `Great question for a bioprocess perspective. At ${hours} hours of runtime, we've established a healthy exponential growth phase. The Spirulina platensis filaments are actively coiling and photosynthesizing under your LEDs. With ${co2Grams}g of CO2 sequestered, this 40L tank is already punching above its weight environmentally.`,
    `The reactor metrics look ${phStatus === "optimal" ? "excellent" : "concerning"}. Biomass: ${biomassGl.toFixed(3)} g/L, pH: ${pH.toFixed(2)}, CO2 captured: ${co2Grams}g. Spirulina is remarkable — it's been used as food by the Aztecs, studied by NASA for space missions, and now it's your personal carbon weapon. Ask me anything about the science!`,
  ];

  return responses[Math.floor(Math.random() * responses.length)];
}

router.post("/chat/message", async (req, res) => {
  try {
    const parsed = SendChatMessageBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const { message, reactorContext } = parsed.data;

    // Save user message
    await db.insert(chatMessagesTable).values({ role: "user", message });

    // Generate response
    const replyText = generateAlgaeWhispererResponse(message, reactorContext);

    // Save assistant response
    await db.insert(chatMessagesTable).values({ role: "assistant", message: replyText });

    res.json({ message: replyText, role: "assistant" });
  } catch (err) {
    req.log.error({ err }, "Failed to send chat message");
    res.status(500).json({ error: "Failed to send chat message" });
  }
});

router.get("/chat/history", async (req, res) => {
  try {
    const messages = await db
      .select()
      .from(chatMessagesTable)
      .orderBy(desc(chatMessagesTable.createdAt))
      .limit(50);

    res.json(
      messages.reverse().map((m) => ({
        id: m.id,
        role: m.role,
        message: m.message,
        createdAt: m.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to get chat history");
    res.status(500).json({ error: "Failed to get chat history" });
  }
});

export default router;
