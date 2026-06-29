/**
 * AI Standardization Engine
 * Converts raw user descriptions into structured industrial symbiosis metadata.
 */

const CATEGORY_KEYWORDS = {
  metal_waste: ["slag", "dust", "furnace", "steel", "iron", "copper", "aluminum", "ash", "shavings", "ore"],
  thermal_energy: ["heat", "steam", "kiln", "exhaust", "flue", "thermal", "hot air", "condensate"],
  chemical_waste: ["acid", "solvent", "catalyst", "alkali", "hydroxide", "sludge", "chemical", "toxic", "spent"],
  wastewater: ["water", "wastewater", "effluent", "sewage", "washwater", "greywater", "liquor"],
  plastics: ["plastic", "pet", "polymer", "flakes", "pellets", "polystyrene", "hdpe", "ldpe", "pvc", "resin"],
  organic_waste: ["peel", "pulp", "organic", "food", "rind", "bagasse", "straw", "compost", "spent grain"],
};

const PHYSICAL_STATES = {
  solid: ["slag", "dust", "ash", "shavings", "flakes", "pellets", "peel", "pulp", "organic", "plastics"],
  liquid: ["water", "wastewater", "effluent", "acid", "solvent", "liquid", "sludge"],
  gas: ["heat", "steam", "exhaust", "flue", "gas"],
};

const HAZARD_KEYWORDS = {
  high: ["acid", "spent sulfuric", "solvent", "toxic", "corrosive", "heavy metal", "lead", "cadmium"],
  medium: ["sludge", "alkali", "chemical", "treated", "effluent", "petrochemical"],
  low: ["slag", "dust", "ash", "wastewater", "organic", "pulp"],
  none: ["heat", "steam", "clean water", "food", "wood", "biomass"],
};

export function standardizeInput(rawDescription, quantity, unit) {
  const normalizedText = rawDescription.toLowerCase().trim();
  
  // 1. Determine Category
  let category = "other_waste";
  let highestScore = 0;
  
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    keywords.forEach(word => {
      if (normalizedText.includes(word)) {
        score += 2;
      }
    });
    // Add extra score if the exact material matches
    if (score > highestScore) {
      highestScore = score;
      category = cat;
    }
  }

  // 2. Determine Material Key
  let material = normalizedText
    .replace(/[^a-z0-9\s-_]/g, "") // Clean characters
    .trim()
    .replace(/\s+/g, "_"); // Replace spaces with underscores
  
  if (!material) {
    material = "unspecified_material";
  }

  // 3. Determine Physical State
  let state = "solid"; // default
  let stateScore = 0;
  for (const [st, keywords] of Object.entries(PHYSICAL_STATES)) {
    let score = 0;
    keywords.forEach(word => {
      if (normalizedText.includes(word)) {
        score += 1;
      }
    });
    if (score > stateScore) {
      stateScore = score;
      state = st;
    }
  }

  // 4. Determine Hazard Level
  let hazardLevel = "none";
  let hazardScore = -1;
  for (const [haz, keywords] of Object.entries(HAZARD_KEYWORDS)) {
    let score = 0;
    keywords.forEach(word => {
      if (normalizedText.includes(word)) {
        score += 2;
      }
    });
    if (score > hazardScore) {
      hazardScore = score;
      hazardLevel = haz;
    }
  }

  // Override hazard level if steam/heat
  if (category === "thermal_energy") {
    hazardLevel = "none";
    state = "gas";
  }

  // 5. Quantity and Unit Standardization
  let finalQty = parseFloat(quantity) || 0;
  let finalUnit = unit || "units";
  
  // Normalize units
  if (["kg", "kilos", "kilograms"].includes(finalUnit.toLowerCase())) {
    // If unit is kg but quantity is large, convert to tons (optional, or keep kg)
    finalUnit = "kg";
  } else if (["t", "ton", "tons", "tonnes"].includes(finalUnit.toLowerCase())) {
    finalUnit = "tons";
  } else if (["m3", "cubic meters", "cubic metres", "liters", "l"].includes(finalUnit.toLowerCase())) {
    if (["liters", "l"].includes(finalUnit.toLowerCase())) {
      finalQty = finalQty / 1000; // Convert liters to m3
    }
    finalUnit = "m³";
  } else if (["mwh", "megawatt hours", "kwh"].includes(finalUnit.toLowerCase())) {
    if (finalUnit.toLowerCase() === "kwh") {
      finalQty = finalQty / 1000;
    }
    finalUnit = "MWh";
  }

  return {
    material,
    displayName: rawDescription.charAt(0).toUpperCase() + rawDescription.slice(1),
    category,
    hazard_level: hazardLevel,
    state,
    quantity: finalQty,
    unit: finalUnit,
  };
}
