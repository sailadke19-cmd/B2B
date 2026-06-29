import { emissionsFactors } from "./mockData";

/**
 * Calculates Euclidean distance between two GPS-coordinate locations on our grid
 */
export function getDistance(loc1, loc2) {
  const dx = loc1.x - loc2.x;
  const dy = loc1.y - loc2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * AI matching score calculator
 * S = w1*C + w2*Q + w3*D + w4*H
 */
export function calculateMatch(waste, demand, generator, consumer) {
  // Weights: Must sum to 1.0 (or 100%)
  const w1 = 0.40; // Compatibility score weight
  const w2 = 0.20; // Quantity match weight
  const w3 = 0.25; // Distance weight
  const w4 = 0.15; // Hazard compatibility weight

  // 1. Compatibility Score (C)
  let C = 0;
  if (waste.material === demand.requiredMaterial) {
    C = 100;
  } else if (waste.category === demand.category) {
    C = 80;
    // Slight penalty if physical states are different (e.g. solid vs liquid)
    if (waste.state !== demand.state) {
      C -= 15;
    }
  } else {
    // Cross-industry matching rules
    // E.g., metal_waste slag matching building material demands
    if (waste.category === "metal_waste" && demand.category === "construction") {
      C = 70;
    } else if (waste.category === "organic_waste" && demand.category === "agriculture") {
      C = 75;
    } else if (waste.category === "wastewater" && demand.category === "cooling") {
      C = 80;
    } else if (waste.category === "thermal_energy" && demand.category === "preheating") {
      C = 85;
    } else {
      C = 10; // low baseline compatibility
    }
  }

  // 2. Quantity Match (Q)
  // How well the offered quantity satisfies the requested quantity
  const qWaste = waste.quantity;
  const qDemand = demand.requiredQuantity;
  let Q = 0;
  
  if (qWaste > 0 && qDemand > 0) {
    const ratio = Math.min(qWaste, qDemand) / Math.max(qWaste, qDemand);
    Q = Math.round(ratio * 100);
  }

  // 3. Distance Factor (D)
  // Higher distance means lower score. Uses an exponential decay function.
  const distanceKm = getDistance(generator.location, consumer.location);
  // Assume a grid map where 1 unit = 2 km. Max typical distance in our industrial cluster is 150 km.
  const actualDistance = Math.round(distanceKm * 2 * 10) / 10;
  const D = Math.round(Math.exp(-actualDistance / 100) * 100);

  // 4. Hazard Compatibility (H)
  // If waste hazard level exceeds buyer's acceptance, the match is rejected or penalized heavily.
  const hazardMap = { none: 0, low: 1, medium: 2, high: 3 };
  const wasteHaz = hazardMap[waste.hazardLevel || waste.hazard_level || "none"];
  const demandHaz = hazardMap[demand.acceptableHazard || "none"];

  let H = 100;
  let incompatibleHazard = false;

  if (wasteHaz > demandHaz) {
    // Waste is more hazardous than demand can accept
    H = 0;
    incompatibleHazard = true;
  } else if (wasteHaz === demandHaz) {
    H = 100;
  } else {
    // Waste is safer than demand requires
    H = 100;
  }

  // Calculate Weighted Score
  let score = Math.round((w1 * C) + (w2 * Q) + (w3 * D) + (w4 * H));

  // Hard filter: if hazard is completely incompatible or category compatibility is zero, set score to 0
  if (incompatibleHazard || C <= 10) {
    score = Math.round(score * 0.1); // Severely penalize, effectively filtering out
  }

  // Expected CO2 saved (Tons)
  // Reuse saves CO2 based on category emission factor
  const matchedQty = Math.min(qWaste, qDemand);
  const baseCO2Saved = matchedQty * (emissionsFactors[waste.category] || 0.15);
  // Subtract transit CO2 emissions (approx 0.0001 tons of CO2 per km per ton of cargo)
  const transitCO2Emissions = matchedQty * actualDistance * 0.00012;
  const co2Saved = Math.max(0, Math.round((baseCO2Saved - transitCO2Emissions) * 10) / 10);

  // Expected Financial Savings ($)
  // Generator saves landfill cost ($70 per ton)
  // Buyer saves by buying cheaper recycled feed ($40 per ton discount compared to virgin materials)
  // Subtract transport cost ($2 per km per ton)
  const transportCost = Math.round(matchedQty * actualDistance * 1.50);
  const generatorSavings = waste.cost === "free" ? matchedQty * 70 : matchedQty * 40;
  const buyerSavings = matchedQty * 60; // offset vs virgin material
  const netSavings = Math.max(0, Math.round(generatorSavings + buyerSavings - transportCost));

  return {
    score: score > 100 ? 100 : score,
    subScores: { C, Q, D, H },
    distance: actualDistance,
    matchedQuantity: matchedQty,
    co2Saved,
    expectedSavings: netSavings,
    transportCost,
    incompatibleHazard,
  };
}

/**
 * Finds and ranks all demands that match a given waste listing
 */
export function findMatchesForWaste(waste, demands, industries) {
  const generator = industries.find(ind => ind.id === waste.userId);
  if (!generator) return [];

  return demands
    .map(demand => {
      const consumer = industries.find(ind => ind.id === demand.userId);
      if (!consumer || consumer.id === generator.id) return null; // Avoid self-matching

      const matchDetails = calculateMatch(waste, demand, generator, consumer);
      return {
        demand,
        consumer,
        ...matchDetails,
      };
    })
    .filter(m => m !== null && m.score > 20) // Filter out very poor/incompatible matches
    .sort((a, b) => b.score - a.score);
}

/**
 * Finds and ranks all waste listings that match a given demand
 */
export function findMatchesForDemand(demand, wastes, industries) {
  const consumer = industries.find(ind => ind.id === demand.userId);
  if (!consumer) return [];

  return wastes
    .map(waste => {
      const generator = industries.find(ind => ind.id === waste.userId);
      if (!generator || generator.id === consumer.id) return null;

      const matchDetails = calculateMatch(waste, demand, generator, consumer);
      return {
        waste,
        generator,
        ...matchDetails,
      };
    })
    .filter(m => m !== null && m.score > 20)
    .sort((a, b) => b.score - a.score);
}
