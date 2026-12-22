export interface ReactorContext {
  biomassGl: number;
  pH: number;
  cumulativeCO2Mg: number;
  ledBrightness: number;
  pumpFlowRate: number;
  elapsedSeconds: number;
}

export function generateWhispererReply(query: string, ctx: ReactorContext): string {
  const q = query.toLowerCase();

  if (/(sensor|mh-?z19b|ndir|real data|hardware|actual)/.test(q)) {
    return (
      `Hardware transparency note: right now this dashboard runs a biological digital-twin simulation ` +
      `(no live sensor attached yet). Our prototype is a hand-scaled 30–40 L Ocean Pearl aquarium tank ` +
      `grown from a 500 mL Spirulina mother culture in Zarrouk's medium on ordinary room air (~0.04% CO₂).\n\n` +
      `Next 30-day milestone: mount an MH-Z19B NDIR CO₂ sensor (~₹1,500–2,500) in a sealed test chamber, ` +
      `measure baseline ppm, run the tank, and log a repeatable measured drop.`
    );
  }

  if (/(ph|alkalin|buffer|bicarbonate|lysis)/.test(q)) {
    const status =
      ctx.pH > 10.5
        ? `ALERT: your simulated pH (${ctx.pH.toFixed(2)}) is above 10.5 — risk of cell stress/lysis.`
        : `Your simulated pH (${ctx.pH.toFixed(2)}) sits inside the optimal 9.2–10.5 window.`;
    return (
      `${status}\n\n` +
      `Spirulina thrives in alkaline Zarrouk's medium rich in sodium bicarbonate (NaHCO₃). As cells absorb ` +
      `dissolved inorganic carbon during photosynthesis, OH⁻ accumulates and pH climbs slowly. Regular aeration ` +
      `and fresh bicarbonate help buffer pH while discouraging competing contaminants.`
    );
  }

  if (/(co2|carbon|oxygen|o2|tree|nasa|capture)/.test(q)) {
    const sessionG = ctx.cumulativeCO2Mg / 1000;
    return (
      `Current simulated session uptake: ${sessionG >= 1 ? sessionG.toFixed(3) + " g" : ctx.cumulativeCO2Mg.toFixed(1) + " mg"} CO₂ ` +
      `at ${ctx.ledBrightness}% LED illumination.\n\n` +
      `In stoichiometry, ~1.83 g CO₂ is fixed per gram of dry Spirulina biomass produced, releasing ~1.33 g O₂. ` +
      `A published 250 L pilot plant using CO₂-enriched air (10% CO₂) reached 796–950 mg/L/day biomass productivity; ` +
      `our home tank runs on room air (~0.04% CO₂), so real rates will be lower and verified during the 30-day pilot.`
    );
  }

  if (/(harvest|protein|eat|dry|yield|when)/.test(q)) {
    const ready = ctx.biomassGl >= 0.8;
    const totalG = ctx.biomassGl * 40;
    const estProteinG = totalG * 0.92 * 0.65;
    return (
      `Simulated biomass density is ${ctx.biomassGl.toFixed(4)} g/L (${totalG.toFixed(1)} g across 40 L), ` +
      `${ready ? "which meets" : "still below"} the 0.80 g/L harvest threshold.\n\n` +
      `At 60–70% protein by dry weight, that volume represents ~${estProteinG.toFixed(1)} g protein (using 65% average, 92% dry recovery). ` +
      `For safe consumption in a real unit, always filter cleanly, rinse, dry thoroughly, and verify food-grade culture purity first.`
    );
  }

  if (/(medium|zarrouk|nutrient|recipe|feed|urea|iron)/.test(q)) {
    return (
      `Our prototype uses standard published Zarrouk's medium:\n` +
      `• Sodium bicarbonate (carbon source & alkaline buffer)\n` +
      `• Sodium chloride (ionic balance)\n` +
      `• Urea (nitrogen source)\n` +
      `• Magnesium sulphate & potassium sulphate\n` +
      `• Phosphoric acid–ferrous sulphate mix (phosphorus & iron trace nutrition)\n\n` +
      `If your tank turns pale yellow-green, replenish nitrogen and trace iron carefully.`
    );
  }

  if (/(health|status|ok|how|doing|tank)/.test(q)) {
    const healthy = ctx.pH <= 10.5 && ctx.pumpFlowRate >= 40 && ctx.ledBrightness >= 40;
    return (
      `Reactor snapshot: ${healthy ? "Nominal operation" : "Attention recommended"}.\n` +
      `• Biomass: ${ctx.biomassGl.toFixed(4)} g/L (40 L vessel)\n` +
      `• pH: ${ctx.pH.toFixed(2)} (target 9.2–10.5)\n` +
      `• LED Flux: ${ctx.ledBrightness}% ${ctx.ledBrightness < 40 ? "(low — growth throttled)" : "(good)"}\n` +
      `• Airlift Pump: ${ctx.pumpFlowRate}% ${ctx.pumpFlowRate < 40 ? "(low — sedimentation risk)" : "(good circulation)"}\n\n` +
      `Reminder: these readings are simulated until the MH-Z19B CO₂ sensor is wired into the test chamber.`
    );
  }

  if (/(scale|hainan|parry|office|hostel|precedent|business)/.test(q)) {
    return (
      `Large-scale precedent already proves the biology: Parry Nutraceuticals began commercial Spirulina production in ` +
      `Tamil Nadu in 1996, and Hainan Island hosts major open raceway farms. Even 605 m² ponds using purified coal flue gas have captured real CO₂.\n\n` +
      `MithraMaram trades land-heavy open ponds for enclosed indoor tanks. One tank won't offset a building — a distributed network of ` +
      `1,000 tanks across hostels, homes, and offices is where impact compounds. Try the B2B Scaler tab to test facility numbers.`
    );
  }

  return (
    `I'm tracking your simulated 40 L tank at ${ctx.biomassGl.toFixed(4)} g/L, pH ${ctx.pH.toFixed(2)}, LED ${ctx.ledBrightness}%, and pump ${ctx.pumpFlowRate}%.\n\n` +
    `Try asking about:\n` +
    `• "Is my reactor healthy?"\n` +
    `• "Explain the pH buffer dynamics"\n` +
    `• "What is in Zarrouk's medium?"\n` +
    `• "When should I harvest?"\n` +
    `• "What sensor is planned next?"`
  );
}
