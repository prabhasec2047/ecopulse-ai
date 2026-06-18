export interface UserHabits {
  transport: {
    carKmPerWeek: number
    carType: 'petrol' | 'diesel' | 'electric' | 'none'
    publicTransportKmPerWeek: number
    flightsPerYear: number
  }
  energy: {
    electricityKwhPerMonth: number
    renewableEnergy: boolean
    naturalGasUsage: 'low' | 'medium' | 'high' | 'none'
  }
  food: {
    dietType: 'vegan' | 'vegetarian' | 'pescatarian' | 'omnivore' | 'heavy-meat'
    foodWasteLevel: 'low' | 'medium' | 'high'
    localFoodPercent: number
  }
  shopping: {
    clothingItemsPerYear: number
    electronicsPerYear: number
    onlineShopping: 'rarely' | 'weekly' | 'daily'
  }
  waste: {
    recyclingHabits: 'always' | 'sometimes' | 'never'
    compostingEnabled: boolean
  }
}

export interface CarbonTwinData {
  currentTwin: {
    totalCO2: number
    breakdown: Record<string, number>
    healthScore: number
    weakestArea: string
    strongestArea: string
  }
  greenTwin: {
    totalCO2: number
    breakdown: Record<string, number>
    healthScore: number
    potentialReduction: number
    moneySaved: number
    treesEquivalent: number
  }
  recommendations: Array<{ area: string; action: string; impact: string }>
  ecoDetective: { highestSource: string; percentage: number; insight: string }
}

export interface Challenge {
  id: string
  title: string
  description: string
  points: number
  category: 'transport' | 'energy' | 'food' | 'waste' | 'shopping'
  completed: boolean
  date: string
}

export interface DiaryEntry {
  id: string
  date: string
  activities: {
    travel?: string
    electricity?: number
    food?: string
    purchases?: string
    waste?: string
  }
  co2Impact: number
  notes: string
}