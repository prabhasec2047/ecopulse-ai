/**
 * types/index.ts
 * Shared TypeScript interfaces used across the app.
 * Keeping types centralised ensures the API, store, and UI
 * all agree on the same data shapes.
 */

/** User's lifestyle habits collected from the Carbon Twin form */
export interface UserHabits {
  transport: {
    carKmPerWeek:             number
    carType:                  'petrol' | 'diesel' | 'electric' | 'none'
    publicTransportKmPerWeek: number
    flightsPerYear:           number
  }
  energy: {
    electricityKwhPerMonth: number
    renewableEnergy:        boolean
    naturalGasUsage:        'low' | 'medium' | 'high' | 'none'
  }
  food: {
    dietType:        'vegan' | 'vegetarian' | 'pescatarian' | 'omnivore' | 'heavy-meat'
    foodWasteLevel:  'low' | 'medium' | 'high'
    localFoodPercent: number
  }
  shopping: {
    clothingItemsPerYear: number
    electronicsPerYear:   number
    onlineShopping:       'rarely' | 'weekly' | 'daily'
  }
  waste: {
    recyclingHabits:  'always' | 'sometimes' | 'never'
    compostingEnabled: boolean
  }
}

/**
 * Full response from the Gemini Carbon Twin API.
 * Contains both the current footprint and the AI-simulated green future.
 */
export interface CarbonTwinData {
  /** The user's current environmental profile */
  currentTwin: {
    totalCO2:    number               // total annual CO₂ in kg
    breakdown:   Record<string, number> // kg per category
    healthScore: number               // 0–100 sustainability score
    weakestArea:  string
    strongestArea: string
  }
  /** AI-simulated profile after adopting sustainable habits */
  greenTwin: {
    totalCO2:          number
    breakdown:         Record<string, number>
    healthScore:       number
    potentialReduction: number  // kg CO₂ saved vs current
    moneySaved:        number   // estimated annual savings in ₹
    treesEquivalent:   number   // trees needed to absorb the same CO₂
  }
  /** Ranked list of personalised actions from Gemini */
  recommendations: Array<{
    area:   string  // e.g. 'transport'
    action: string  // e.g. 'Use public transport twice a week'
    impact: string  // e.g. 'Saves 140 kg CO₂/year'
  }>
  /** Eco Detective — highlights the single biggest emission source */
  ecoDetective: {
    highestSource: string
    percentage:    number
    insight:       string
  }
}

/** A single eco challenge that a user can complete to earn points */
export interface Challenge {
  id:          string
  title:       string
  description: string
  points:      number
  category:    'transport' | 'energy' | 'food' | 'waste' | 'shopping'
  completed:   boolean
  date:        string // ISO date string — YYYY-MM-DD
}

/** A single Carbon Diary log entry */
export interface DiaryEntry {
  id:   string
  date: string
  activities: {
    travel?:      string
    electricity?: number
    food?:        string
    purchases?:   string
    waste?:       string
  }
  co2Impact: number // calculated kg CO₂ for this entry
  notes:     string
}