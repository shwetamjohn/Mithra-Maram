import { Router } from "express";
import { AnalyzeCultureHealthBody } from "@workspace/api-zod";

const router = Router();

function analyzeColorProfile(imageDataUrl: string): {
  status: "healthy" | "nutrient_deficient" | "culture_crash";
  confidence: number;
  label: string;
  description: string;
  recommendations: string[];
  colorProfile: string;
} {
  // Mock computer vision — sample characteristics from data URL length/hash
  const hash = imageDataUrl.length % 100;

  if (hash < 50) {
    return {
      status: "healthy",
      confidence: 95 + (hash % 5),
      label: "Healthy Culture — Emerald Green Matrix",
      description:
        "Spirulina filaments are tightly coiled and optimizing photosynthesis. Chlorophyll-a and phycocyanin concentrations indicate a dense, active culture at peak metabolic efficiency. Cell integrity is intact with no signs of lysis.",
      recommendations: [
        "Maintain current LED brightness and pump flow rate",
        "Plan harvest at 80-90% of carrying capacity (1.2-1.35 g/L)",
        "Continue bicarbonate supplementation if pH approaches 10.5",
        "Consider partial harvest to maintain exponential growth phase",
      ],
      colorProfile: "Deep emerald green — high chlorophyll density",
    };
  } else if (hash < 80) {
    return {
      status: "nutrient_deficient",
      confidence: 82 + (hash % 8),
      label: "Nutrient Deficient — Pale/Yellowish Green Matrix",
      description:
        "Color spectrum analysis indicates chlorosis — yellowing due to nitrogen or bicarbonate depletion. Phycocyanin production is reduced, suggesting the culture is under nutrient stress. Growth rate will decline if not addressed within 24-48 hours.",
      recommendations: [
        "Add specialized Spirulina growth media or household baking soda (NaHCO3) immediately",
        "Check nitrogen source — add urea or ammonium bicarbonate",
        "Reduce LED brightness to 60% to lower photosynthetic demand while nutrients recover",
        "Increase pump flow rate to improve nutrient distribution",
        "Test pH — target 9.0-9.5 range for optimal bicarbonate buffering",
      ],
      colorProfile: "Pale yellow-green — reduced chlorophyll, possible nitrogen stress",
    };
  } else {
    return {
      status: "culture_crash",
      confidence: 93 + (hash % 7),
      label: "Culture Crash — Milky Gray/White Matrix",
      description:
        "Severe lysis detected. Cell membrane integrity has been compromised — likely due to extreme pH excursion above 11.0, temperature shock, or contamination. The milky white turbidity is characteristic of lysed Spirulina cells releasing intracellular contents into solution.",
      recommendations: [
        "IMMEDIATE ACTION REQUIRED: Drain tank via bottom valve",
        "Thoroughly sanitize all surfaces with 70% ethanol or dilute bleach solution",
        "Flush the airlift loop and all tubing with clean water",
        "Prepare fresh growth medium with proper pH (9.0-9.5) and nutrients",
        "Restart culture with a fresh inoculum at 0.05-0.1 g/L",
        "Implement pH monitoring alarm at 10.3 to prevent future crashes",
      ],
      colorProfile: "Milky white/gray — severe lysis, high turbidity from cell debris",
    };
  }
}

router.post("/culture-health/analyze", async (req, res) => {
  try {
    const parsed = AnalyzeCultureHealthBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    // Simulate processing delay for realistic UX
    await new Promise((resolve) => setTimeout(resolve, 800));

    const result = analyzeColorProfile(parsed.data.imageDataUrl);
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to analyze culture health");
    res.status(500).json({ error: "Failed to analyze culture health" });
  }
});

export default router;
