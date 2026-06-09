export interface ParsedEcoAction {
  type: string;
  description: string;
  co2SavedG: number;
  quantity: number;
}

export function parseEcoText(text: string) {
  const lowerText = text.toLowerCase();
  const actions: ParsedEcoAction[] = [];
  let totalCO2SavedG = 0;

  // transit
  if (/subway|metro|bus|train|transit|public transport/.test(lowerText)) {
    const kmMatch = lowerText.match(/(\d+(?:\.\d+)?)\s*km/);
    const qty = kmMatch ? parseFloat(kmMatch[1]) : 1;
    actions.push({
      type: "transit",
      description: "Used public transit",
      co2SavedG: qty * 200,
      quantity: qty
    });
  }

  // drove / car
  if (/drove|driving|car/.test(lowerText) && !/without car|avoided car/.test(lowerText)) {
    actions.push({
      type: "other",
      description: "Drove a car (no savings)",
      co2SavedG: 0,
      quantity: 1
    });
  }

  // recycling
  if (/recycl|recycled/.test(lowerText)) {
    const unitMatch = lowerText.match(/(\d+)\s*(?:cans?|bottles?|units?|items?|things?)/);
    const qty = unitMatch ? parseInt(unitMatch[1]) : 1;
    actions.push({
      type: "recycling",
      description: "Recycled items",
      co2SavedG: qty * 90,
      quantity: qty
    });
  }

  // plant based
  if (/plant.?based|vegan|vegetarian|salad/.test(lowerText)) {
    actions.push({
      type: "diet",
      description: "Plant-based meal",
      co2SavedG: 1200,
      quantity: 1
    });
  }

  // bike / walk
  if (/bike|cycl|walk|walked/.test(lowerText)) {
    const kmMatch = lowerText.match(/(\d+(?:\.\d+)?)\s*km/);
    const qty = kmMatch ? parseFloat(kmMatch[1]) : 1;
    actions.push({
      type: "transit",
      description: "Active transport",
      co2SavedG: qty * 50,
      quantity: qty
    });
  }

  // energy
  if (/energy.?sav|led|turned off|unplug/.test(lowerText)) {
    actions.push({
      type: "energy",
      description: "Energy saving action",
      co2SavedG: 100,
      quantity: 1
    });
  }

  totalCO2SavedG = actions.reduce((sum, a) => sum + a.co2SavedG, 0);

  const equivalents = {
    indoorTrees: parseFloat((totalCO2SavedG / 600).toFixed(2)),
    carKmAvoided: parseFloat((totalCO2SavedG / 200).toFixed(2)),
    smartphoneCharges: parseFloat((totalCO2SavedG / 10).toFixed(2)),
  };

  return {
    actions,
    totalCO2SavedG,
    congratsMessage: totalCO2SavedG > 0 ? "Incredible work! The algae breathes easier." : "No significant savings detected this time, keep trying!",
    equivalents
  };
}
