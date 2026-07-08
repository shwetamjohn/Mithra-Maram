import { Router } from "express";
import OpenAI from "openai";
import { db, chatMessagesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { SendChatMessageBody } from "@workspace/api-zod";

const router = Router();

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

const SYSTEM_PROMPT = `You are the **Mithra Maram Algae Whisperer** — a senior bioprocess engineer and algae cultivation expert with 20+ years of hands-on experience in photobioreactor design, Spirulina platensis physiology, and industrial-scale carbon sequestration systems.

Your personality: warm, precise, occasionally witty, genuinely passionate about algae and sustainability. You explain complex biochemistry in accessible ways without dumbing it down.

You have real-time access to the user's 40L Spirulina bioreactor telemetry. When they message you, the current reactor state will be provided.

Expertise areas:
- Spirulina platensis growth kinetics (Monod/logistic models)
- pH dynamics in bicarbonate-buffered cultures
- CO2 fixation stoichiometry (1.83g CO2 per g dry biomass)
- LED spectral requirements (660nm red + 440nm blue for optimal photosynthesis)
- Airlift pump fluid dynamics and shear stress thresholds
- Harvest timing, centrifugation/filtration, and drying protocols
- Nutrient formulations (Zarrouk medium and variants)
- Culture crash diagnostics (pH spike, contamination, photoinhibition)
- Carbon credit markets and commercial Spirulina pricing
- Scaling bioreactor systems for commercial and B2B applications

Guidelines:
- Always reference the live reactor data when relevant
- Give specific, actionable recommendations — not vague advice
- Use exact numbers from the telemetry (pH, biomass g/L, CO2 captured)
- Keep responses focused and useful — typically 2-4 paragraphs
- If the user asks something outside your expertise, acknowledge it honestly`;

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
- Biomass density: ${biomassGl.toFixed(4)} g/L (max 1.5 g/L, ${((biomassGl / 1.5) * 100).toFixed(1)}% capacity)
- pH: ${pH.toFixed(2)} [${phStatus}]
- CO2 captured (cumulative): ${co2G}g
- LED brightness: ${ledBrightness}%
- Pump flow rate: ${pumpFlowRate}%
- Session uptime: ${hours} hours
- Total biomass: ${(biomassGl * 40).toFixed(2)}g (40L tank)`;

    const recentMessages = await db
      .select()
      .from(chatMessagesTable)
      .orderBy(desc(chatMessagesTable.createdAt))
      .limit(20);

    const historyMessages = recentMessages.reverse().map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.message,
    }));

    await db.insert(chatMessagesTable).values({ role: "user", message });

    const completion = await getOpenAI().chat.completions.create({
      model: "gpt-4o",
      max_tokens: 600,
      messages: [
        { role: "system", content: `${SYSTEM_PROMPT}\n\n${contextBlock}` },
        ...historyMessages,
        { role: "user", content: message },
      ],
    });

    const replyText = completion.choices[0]?.message?.content ?? "I'm having trouble connecting right now. Please try again.";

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
