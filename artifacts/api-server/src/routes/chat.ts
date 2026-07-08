import { Router } from "express";
import OpenAI from "openai";
import { db, chatMessagesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { SendChatMessageBody } from "@workspace/api-zod";

const router = Router();

const SYSTEM_PROMPT = `You are the **Mithra Maram Algae Whisperer** — a senior bioprocess engineer and algae cultivation expert with 20+ years of hands-on experience in photobioreactor design, Spirulina platensis physiology, and industrial-scale carbon sequestration systems.

Your personality: warm, precise, occasionally witty, genuinely passionate about algae and sustainability. You explain complex biochemistry in accessible ways without dumbing it down.

You have real-time access to the user's 40L Spirulina bioreactor telemetry provided in the system message.

Guidelines:
- Always reference the live reactor data when relevant — use the exact numbers
- Give specific, actionable recommendations — not vague advice
- Keep responses focused: 2–4 paragraphs max
- Use plain text, no markdown headers or bullet lists in responses`;

// Rich fallback when OpenAI quota/key unavailable
function localResponse(message: string, ctx: {
  biomassGl: number; pH: number; cumulativeCO2Mg: number;
  ledBrightness: number; pumpFlowRate: number; elapsedSeconds: number;
}): string {
  const lower = message.toLowerCase();
  const { biomassGl, pH, cumulativeCO2Mg, ledBrightness, pumpFlowRate, elapsedSeconds } = ctx;
  const hours = (elapsedSeconds / 3600).toFixed(1);
  const co2G = (cumulativeCO2Mg / 1000).toFixed(3);
  const capacityPct = ((biomassGl / 1.5) * 100).toFixed(1);
  const phOk = pH <= 10.5;

  if (/health|status|how is|ok\?|doing|good/.test(lower)) {
    if (phOk) {
      return `Your bioreactor is in excellent health right now. Biomass is at ${biomassGl.toFixed(4)} g/L (${capacityPct}% of carrying capacity), and pH is holding steady at ${pH.toFixed(2)} — right in the optimal 9.2–10.5 window for Spirulina platensis. The bicarbonate buffer is functioning well, keeping up with the CO2 draw-down from photosynthesis. We've sequestered ${co2G}g of CO2 over ${hours} hours — a solid rate at this growth stage. Keep the LEDs at ${ledBrightness}% and maintain current pump flow; the culture looks happy.`;
    } else {
      return `I'm seeing some stress indicators. pH has climbed to ${pH.toFixed(2)}, which is above the safe upper limit of 10.5 for Spirulina. This happens when photosynthesis outpaces your bicarbonate buffer's ability to replenish CO2. At this level, cell membranes start to experience alkaline lysis — you'll notice a colour shift toward yellow-brown if it continues. I'd recommend adding 0.5–1g/L of NaHCO3 immediately and dropping LED brightness to 60% to slow the CO2 drawdown. Act within the hour to protect the culture.`;
    }
  }

  if (/ph|alkalin|acid|buffer|bicarbonate/.test(lower)) {
    return `pH is currently ${pH.toFixed(2)}, which is ${phOk ? "optimal" : "elevated and concerning"}. In Spirulina cultures, pH rises as photosynthesis fixes CO2 and depletes the dissolved inorganic carbon pool — your sodium bicarbonate buffer is the first line of defence. The sweet spot is 9.2–10.5; above 10.5 you risk alkaline lysis where cell walls rupture. We've fixed ${co2G}g of CO2 so far across ${hours} hours, which gives you a sense of how hard your culture is working. ${phOk ? "Buffer levels appear adequate — no action needed right now." : "Add sodium bicarbonate at 1g/L and consider reducing LED intensity to 65% to ease the photosynthetic drive."}`;
  }

  if (/co2|carbon|sequester|capture|fix/.test(lower)) {
    return `Excellent question on the carbon chemistry! We've captured ${co2G}g of CO2 cumulatively over ${hours} hours of operation. Spirulina fixes CO2 at a stoichiometric ratio of 1.83g per gram of dry biomass produced — one of the most efficient biological carbon sinks known. At your current biomass density of ${biomassGl.toFixed(4)} g/L across a 40L tank, the culture is fixing approximately ${(biomassGl * 40 * 1.83 * 0.35 / 86400 * 1000).toFixed(2)}mg per second during peak daylight. To put ${co2G}g in perspective, that's equivalent to the CO2 absorbed by roughly ${(parseFloat(co2G) / 0.6).toFixed(1)} mature indoor plants in the same timeframe.`;
  }

  if (/grow|biomass|density|culture|doubling/.test(lower)) {
    return `Biomass density is currently ${biomassGl.toFixed(4)} g/L — that's ${capacityPct}% of the 1.5 g/L carrying capacity for this system. Spirulina follows logistic growth kinetics: fast exponential growth in the early phase (where you are now), gradually slowing as nutrients and light become limiting near the carrying capacity. With LED brightness at ${ledBrightness}%, your effective growth rate is approximately ${(0.35 * ledBrightness / 100).toFixed(3)} g/L/day. Total dry biomass equivalent in the 40L tank: ${(biomassGl * 40).toFixed(2)}g. I'd recommend harvesting at around 1.2 g/L (80% capacity) to maximise productivity over time.`;
  }

  if (/led|light|bright|photosynthes|lamp/.test(lower)) {
    return `LEDs are currently at ${ledBrightness}% intensity. Spirulina is a photolithotroph — light is its sole energy source, driving both growth and CO2 fixation. At ${ledBrightness}%, photosynthesis is ${ledBrightness >= 80 ? "running at high efficiency — close to optimal" : ledBrightness >= 50 ? "moderate — good for stable growth" : "somewhat limited — consider increasing to 70%+ if culture is healthy"}. One nuance: above 95% intensity, Spirulina exhibits photoinhibition where excess photons actually damage the photosystem II reaction centres, wasting energy as heat. The optimal range for maximum productivity is 75–90%. With pH at ${pH.toFixed(2)}, ${phOk ? "your current setting looks fine" : "I'd actually recommend reducing LED intensity to ease the high-pH stress"}.`;
  }

  if (/pump|flow|mix|airlift|agit|circul/.test(lower)) {
    return `Pump flow is at ${pumpFlowRate}%. In a vertical airlift photobioreactor like this, the pump drives the riser-downcomer circulation that keeps Spirulina filaments in suspension and ensures all cells cycle through the illuminated zone regularly. Too slow (below ~35%) and you get density stratification — cells sediment, block light, and the bottom of the culture goes anoxic. Too fast (above 90%) and fluid shear stress physically damages the long helical trichomes. ${pumpFlowRate >= 45 && pumpFlowRate <= 85 ? "Current flow rate is in the ideal operating window — circulation looks healthy." : pumpFlowRate < 45 ? "I'd recommend increasing flow to at least 50% to prevent settling." : "Consider backing off slightly to reduce shear stress on the filaments."}`;
  }

  if (/harvest|collect|extract|when|ready/.test(lower)) {
    return `Harvest timing is one of the most impactful decisions in Spirulina cultivation. The optimal harvest point is 80–90% of carrying capacity — around 1.2–1.35 g/L for your system. You're currently at ${biomassGl.toFixed(4)} g/L (${capacityPct}% capacity), so ${biomassGl >= 1.2 ? "you're approaching harvest time — I'd start planning your filtration run." : `you have roughly ${((1.2 - biomassGl) / (0.35 * ledBrightness / 100 / 24)).toFixed(1)} hours remaining at current growth rate.`} For harvest: pump culture through a 50–100 micron stainless mesh filter, wash twice with clean water, then either freeze-dry or press-dry at 40°C max to preserve the phycocyanin pigment. Expected yield: approximately ${(biomassGl * 40 * 0.85).toFixed(1)}g dry Spirulina powder.`;
  }

  if (/scale|commercial|b2b|business|invest/.test(lower)) {
    return `Great question for the B2B angle. A single 40L column like yours sequesters roughly ${(biomassGl * 40 * 1.83 * 365 * 0.35).toFixed(0)}g of CO2 annually at current growth rates. For meaningful commercial impact, you'd be looking at arrays of 50–500 columns. The unit economics get compelling at scale: Spirulina powder sells at €20–40/kg premium grade, and verified carbon credits trade at €50–80/tonne on voluntary markets. A 100-column system (4,000L total) could generate 8–12kg of dry biomass per harvest cycle plus carbon offset revenue. Check the B2B Scaler module for a full financial model with your facility type.`;
  }

  if (/nutrient|zarrouk|nitrogen|nitrate|phosphate|medium/.test(lower)) {
    return `Spirulina thrives in Zarrouk's medium — the standard formulation includes 16.8g/L NaHCO3 (your pH buffer and carbon source), 2.5g/L NaNO3 (nitrogen), 0.5g/L K2HPO4 (phosphorus), plus trace minerals. The bicarbonate is critical: it's both the buffer that controls pH and the carbon source for autotrophic growth. Depletion shows up as rising pH (above 10.5) and yellowing culture. For a 40L tank, a maintenance dose of 2–4g NaHCO3 every 3–5 days keeps the buffer healthy. Nitrogen depletion causes protein content to drop and gives the culture a yellowish tint. At ${biomassGl.toFixed(4)} g/L current density, nutrient demand is ${biomassGl > 0.8 ? "increasing significantly — consider topping up nutrients soon" : "manageable at this growth stage"}.`;
  }

  // General fallback
  const generalResponses = [
    `That's a great topic to dig into. Right now your reactor is showing biomass at ${biomassGl.toFixed(4)} g/L with pH ${pH.toFixed(2)} — ${phOk ? "both in healthy ranges" : "pH is elevated and needs attention"}. We've sequestered ${co2G}g of CO2 over ${hours} hours of operation. Spirulina platensis is a truly remarkable organism: it's been consumed by the Aztecs, studied by NASA for space missions, and is now one of the most promising tools in the climate tech toolkit. What specific aspect would you like to explore further?`,
    `With ${hours} hours of runtime logged and ${co2G}g of CO2 captured, your bioreactor is making a real environmental contribution. The Spirulina filaments in your column are photosynthesising at LED brightness ${ledBrightness}%, fixing carbon into protein-rich biomass at a rate that outperforms most terrestrial crops per unit area. Ask me anything specific — pH dynamics, harvest timing, CO2 stoichiometry, scaling economics — I'm here for all of it.`,
  ];
  return generalResponses[Math.floor(Math.random() * generalResponses.length)];
}

router.post("/chat/message", async (req, res) => {
  try {
    const parsed = SendChatMessageBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const { message, reactorContext } = parsed.data;
    const { biomassGl, pH, cumulativeCO2Mg, ledBrightness, pumpFlowRate, elapsedSeconds } = reactorContext;
    const hours = (elapsedSeconds / 3600).toFixed(1);
    const co2G = (cumulativeCO2Mg / 1000).toFixed(3);
    const phStatus = pH <= 10.5 ? "OPTIMAL" : "HIGH — RISK OF LYSIS";

    const contextBlock = `[LIVE REACTOR TELEMETRY]
- Biomass: ${biomassGl.toFixed(4)} g/L (${((biomassGl / 1.5) * 100).toFixed(1)}% of 1.5 g/L max)
- pH: ${pH.toFixed(2)} [${phStatus}]
- CO2 captured: ${co2G}g cumulative
- LED: ${ledBrightness}% | Pump: ${pumpFlowRate}%
- Uptime: ${hours}h | Tank: 40L`;

    // Fetch recent conversation history for context
    const recentMessages = await db
      .select()
      .from(chatMessagesTable)
      .orderBy(desc(chatMessagesTable.createdAt))
      .limit(16);

    const historyMessages = recentMessages.reverse().map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.message,
    }));

    // Save user message
    await db.insert(chatMessagesTable).values({ role: "user", message });

    let replyText: string;

    // Try OpenAI first, fall back to local if quota/auth issue
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey.length > 20 && !apiKey.startsWith("sk-abcde")) {
      try {
        const openai = new OpenAI({ apiKey });
        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          max_tokens: 500,
          messages: [
            { role: "system", content: `${SYSTEM_PROMPT}\n\n${contextBlock}` },
            ...historyMessages,
            { role: "user", content: message },
          ],
        });
        replyText = completion.choices[0]?.message?.content ?? localResponse(message, reactorContext);
      } catch (aiErr: any) {
        // Quota exceeded or auth error — use rich local fallback
        req.log.warn({ err: aiErr?.message }, "OpenAI unavailable, using local response");
        replyText = localResponse(message, reactorContext);
      }
    } else {
      replyText = localResponse(message, reactorContext);
    }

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
