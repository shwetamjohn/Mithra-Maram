export interface EcoAction {
  type: "transit" | "recycling" | "diet" | "energy" | "other";
  description: string;
  co2SavedG: number;
  quantity: number;
}

export interface EcoAnalysisResult {
  actions: EcoAction[];
  totalCO2SavedG: number;
  congratsMessage: string;
  equivalents: {
    indoorTrees: number;
    carKmAvoided: number;
    smartphoneCharges: number;
  };
}

export function parseEcoText(text: string): EcoAnalysisResult {
  const lower = text.toLowerCase();
  const actions: EcoAction[] = [];

  // Transit: subway/metro/bus/train/walk/bike/cycle instead of driving
  const kmMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:km|kilomet(?:er|re)s?)/);
  const transitMatch = /(subway|metro|bus|train|walk(?:ed|ing)?|bik(?:e|ed|ing)|cycl(?:e|ed|ing)|public transit|carpool)/.test(lower);
  if (transitMatch) {
    const km = kmMatch ? parseFloat(kmMatch[1]) : 8;
    const saved = km * 200; // ~200g CO2/km avoided vs passenger car
    actions.push({
      type: "transit",
      description: `Low-carbon commute (${km} km) instead of solo driving`,
      co2SavedG: saved,
      quantity: km,
    });
  }

  // Recycling cans / bottles / plastic / paper
  const canMatch = lower.match(/(\d+)\s*(?:cans?|bottles?|containers?|items?)/);
  if (/recycl/.test(lower) || canMatch) {
    const count = canMatch ? parseInt(canMatch[1], 10) : 3;
    const isBottle = /bottle/.test(lower);
    const factor = isBottle ? 80 : 90;
    actions.push({
      type: "recycling",
      description: `Recycled ${count} ${isBottle ? "bottle(s)" : "can(s) / container(s)"}`,
      co2SavedG: count * factor,
      quantity: count,
    });
  }

  // Plant-based / vegan / vegetarian meal
  const mealMatch = lower.match(/(\d+)\s*(?:vegan|vegetarian|plant[- ]based)\s*meals?/);
  if (/(vegan|vegetarian|plant[- ]based|meatless|spirulina)/.test(lower)) {
    const meals = mealMatch ? parseInt(mealMatch[1], 10) : 1;
    actions.push({
      type: "diet",
      description: `${meals} plant-based / low-footprint meal${meals > 1 ? "s" : ""}`,
      co2SavedG: meals * 1200,
      quantity: meals,
    });
  }

  // Energy savings: LED, AC off, cold wash, unplugged, solar
  if (/(unplug|turn(?:ed)? off|lights? off|cold wash|air[- ]dr(?:y|ied)|led|no ac|solar|fan instead)/.test(lower)) {
    actions.push({
      type: "energy",
      description: "Reduced household electricity / appliance usage",
      co2SavedG: 450,
      quantity: 1,
    });
  }

  // Reusable bottle / bag / cup
  if (/(reusable|tote bag|steel bottle|cloth bag|refill)/.test(lower)) {
    actions.push({
      type: "other",
      description: "Avoided single-use packaging with reusable items",
      co2SavedG: 160,
      quantity: 1,
    });
  }

  // Fallback if no specific keyword matched
  if (actions.length === 0) {
    actions.push({
      type: "other",
      description: "General eco-conscious daily action logged",
      co2SavedG: 250,
      quantity: 1,
    });
  }

  const totalCO2SavedG = actions.reduce((sum, a) => sum + a.co2SavedG, 0);

  return {
    actions,
    totalCO2SavedG,
    congratsMessage:
      totalCO2SavedG >= 2000
        ? "Strong daily offset — that adds up fast when shared across a whole hostel or campus."
        : "Every gram logged builds momentum alongside your adopted MithraMaram tank.",
    equivalents: {
      indoorTrees: totalCO2SavedG / 57.5, // ~21 kg CO2/year ≈ 57.5 g/day per mature tree
      carKmAvoided: totalCO2SavedG / 200,
      smartphoneCharges: totalCO2SavedG / 8.2,
    },
  };
}
