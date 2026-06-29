export const initialIndustries = [
  {
    id: "ind-1",
    name: "Apex Steel Mill",
    type: "Heavy Manufacturing",
    location: { name: "Sector 4 Industrial Zone", x: 25, y: 35 },
    verified: true,
    sustainabilityScore: 78,
  },
  {
    id: "ind-2",
    name: "Titan Cement Plant",
    type: "Construction Materials",
    location: { name: "North Ridge Quays", x: 45, y: 80 },
    verified: true,
    sustainabilityScore: 84,
  },
  {
    id: "ind-3",
    name: "Green Valley Paper Co",
    type: "Pulp & Paper",
    location: { name: "East River Valley", x: 80, y: 40 },
    verified: true,
    sustainabilityScore: 92,
  },
  {
    id: "ind-4",
    name: "Horizon Chemicals",
    type: "Chemical Processing",
    location: { name: "West Port Basin", x: 15, y: 70 },
    verified: true,
    sustainabilityScore: 71,
  },
  {
    id: "ind-5",
    name: "EcoFood Processing",
    type: "Food & Beverage",
    location: { name: "South Farms Link", x: 60, y: 20 },
    verified: true,
    sustainabilityScore: 88,
  },
  {
    id: "ind-6",
    name: "Nova Plastics",
    type: "Plastics Manufacturing",
    location: { name: "Central Loop Tech Park", x: 50, y: 50 },
    verified: false,
    sustainabilityScore: 65,
  }
];

export const initialByproducts = [
  {
    id: "waste-1",
    userId: "ind-1", // Apex Steel
    companyName: "Apex Steel Mill",
    material: "furnace_slag",
    displayName: "Blast Furnace Steel Slag",
    category: "metal_waste",
    quantity: 650,
    unit: "tons",
    hazardLevel: "low",
    state: "solid",
    properties: "High silicate and iron oxide content, size 10-40mm",
    availability: "Immediate / Monthly",
    cost: "exchange",
    price: 0,
    co2Factor: 0.28, // Tons CO2 saved per ton reused
  },
  {
    id: "waste-2",
    userId: "ind-3", // Green Valley Paper
    companyName: "Green Valley Paper Co",
    material: "process_steam_heat",
    displayName: "Residual Waste Steam (140°C)",
    category: "thermal_energy",
    quantity: 400,
    unit: "MWh",
    hazardLevel: "none",
    state: "gas",
    properties: "Superheated low-pressure steam, 3.5 bar pressure line",
    availability: "Continuous supply",
    cost: "sell",
    price: 15, // $ per MWh
    co2Factor: 0.19, // Tons CO2 saved per MWh
  },
  {
    id: "waste-3",
    userId: "ind-4", // Horizon Chemicals
    companyName: "Horizon Chemicals",
    material: "spent_sulfuric_acid",
    displayName: "Spent Sulfuric Acid (60%)",
    category: "chemical_waste",
    quantity: 80,
    unit: "tons",
    hazardLevel: "high",
    state: "liquid",
    properties: "Corrosive liquid, minor organic impurities",
    availability: "Bi-weekly batches",
    cost: "sell",
    price: 45, // $ per ton (includes treatment discount)
    co2Factor: 0.42,
  },
  {
    id: "waste-4",
    userId: "ind-5", // EcoFood
    companyName: "EcoFood Processing",
    material: "wastewater_effluent",
    displayName: "Pre-treated Organic Wastewater",
    category: "wastewater",
    quantity: 1200,
    unit: "m³",
    hazardLevel: "low",
    state: "liquid",
    properties: "BOD < 50mg/L, COD < 150mg/L, non-toxic",
    availability: "Continuous flow",
    cost: "free",
    price: 0,
    co2Factor: 0.08,
  },
  {
    id: "waste-5",
    userId: "ind-5", // EcoFood
    companyName: "EcoFood Processing",
    material: "organic_peels",
    displayName: "Citrus and Fruit Pulp Waste",
    category: "organic_waste",
    quantity: 180,
    unit: "tons",
    hazardLevel: "none",
    state: "solid",
    properties: "Moist organic mash, high citric acid content, pH 3.8",
    availability: "Weekly",
    cost: "free",
    price: 0,
    co2Factor: 0.12,
  }
];

export const initialDemands = [
  {
    id: "demand-1",
    userId: "ind-2", // Titan Cement
    companyName: "Titan Cement Plant",
    requiredMaterial: "furnace_slag",
    displayName: "Iron/Steel Slag or Pozzolanic Ash",
    category: "metal_waste",
    requiredQuantity: 800,
    unit: "tons",
    state: "solid",
    acceptableHazard: "low",
  },
  {
    id: "demand-2",
    userId: "ind-1", // Apex Steel
    companyName: "Apex Steel Mill",
    requiredMaterial: "wastewater_effluent",
    displayName: "Cooling Tower Makeup Water",
    category: "wastewater",
    requiredQuantity: 1000,
    unit: "m³",
    state: "liquid",
    acceptableHazard: "low",
  },
  {
    id: "demand-3",
    userId: "ind-6", // Nova Plastics
    companyName: "Nova Plastics",
    requiredMaterial: "recycled_pet_flakes",
    displayName: "PET Flakes or Recycled Polymer feedstock",
    category: "plastics",
    requiredQuantity: 250,
    unit: "tons",
    state: "solid",
    acceptableHazard: "none",
  },
  {
    id: "demand-4",
    userId: "ind-2", // Titan Cement
    companyName: "Titan Cement Plant",
    requiredMaterial: "spent_sulfuric_acid",
    displayName: "Industrial Acid for Gypsum Production",
    category: "chemical_waste",
    requiredQuantity: 100,
    unit: "tons",
    state: "liquid",
    acceptableHazard: "high",
  },
  {
    id: "demand-5",
    userId: "ind-3", // Green Valley Paper
    companyName: "Green Valley Paper Co",
    requiredMaterial: "process_steam_heat",
    displayName: "Preheating Heat Stream",
    category: "thermal_energy",
    requiredQuantity: 300,
    unit: "MWh",
    state: "gas",
    acceptableHazard: "none",
  }
];

export const initialTransactions = [
  {
    id: "tx-1",
    wasteId: "waste-1",
    wasteName: "Blast Furnace Steel Slag",
    wasteGenerator: "Apex Steel Mill",
    demandId: "demand-1",
    wasteUser: "Titan Cement Plant",
    quantity: 650,
    unit: "tons",
    status: "completed",
    co2Saved: 182, // 650 * 0.28
    landfillDiverted: 650, // tons
    financialSavings: 19500, // e.g. landfill fee savings + raw materials savings
    date: "2026-05-15",
  },
  {
    id: "tx-2",
    wasteId: "waste-4",
    wasteName: "Pre-treated Organic Wastewater",
    wasteGenerator: "EcoFood Processing",
    demandId: "demand-2",
    wasteUser: "Apex Steel Mill",
    quantity: 1000,
    unit: "m³",
    status: "active",
    co2Saved: 80,
    landfillDiverted: 0, // wastewater isn't landfill, but recycled
    financialSavings: 4000,
    date: "2026-06-01",
  }
];

export const emissionsFactors = {
  metal_waste: 0.28, // CO2 saved per kg/ton
  thermal_energy: 0.19,
  chemical_waste: 0.42,
  wastewater: 0.08,
  plastics: 1.15,
  organic_waste: 0.12,
};
