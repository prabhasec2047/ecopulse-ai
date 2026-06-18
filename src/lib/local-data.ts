export const ECO_FLASH_CARDS = [
  { id: 1, title: 'Car emissions', fact: 'A single car trip of 10 km emits roughly 2.3 kg of CO₂.' },
  { id: 2, title: 'Plant-based diet', fact: 'Switching to a vegan diet can reduce your food footprint by up to 73%.' },
  { id: 3, title: 'Fast fashion', fact: 'The fashion industry produces 10% of global CO₂ emissions annually.' },
  { id: 4, title: 'Home energy', fact: 'LED bulbs use 75% less energy than traditional incandescent lights.' },
  { id: 5, title: 'Food waste', fact: 'If food waste were a country, it would be the third-largest emitter of greenhouse gases.' },
  { id: 6, title: 'Trees', fact: 'A single mature tree absorbs approximately 21 kg of CO₂ per year.' },
  { id: 7, title: 'Flying', fact: 'One transatlantic flight can emit more CO₂ than two months of driving.' },
  { id: 8, title: 'Recycling', fact: 'Recycling one aluminium can saves enough energy to power a TV for 3 hours.' },
]

export const ECO_QUOTES = [
  { text: 'The Earth is what we all have in common.', author: 'Wendell Berry' },
  { text: 'In every walk with nature, one receives far more than he seeks.', author: 'John Muir' },
  { text: 'The greatest threat to our planet is the belief that someone else will save it.', author: 'Robert Swan' },
  { text: 'We do not inherit the earth from our ancestors; we borrow it from our children.', author: 'Native American Proverb' },
  { text: 'Act as if what you do makes a difference. It does.', author: 'William James' },
]

export const ECO_CHALLENGES = [
  { id: 'c1', title: 'Walk instead of drive', description: 'Walk or cycle for trips under 2 km today.', points: 20, category: 'transport' as const },
  { id: 'c2', title: 'Carry a reusable bottle', description: 'Use a reusable water bottle all day.', points: 10, category: 'waste' as const },
  { id: 'c3', title: 'Meat-free meal', description: 'Replace one meal with a plant-based option.', points: 15, category: 'food' as const },
  { id: 'c4', title: 'Reduce electricity', description: 'Turn off all unused lights and standby devices.', points: 10, category: 'energy' as const },
  { id: 'c5', title: 'Public transport', description: 'Use public transport for at least one trip.', points: 20, category: 'transport' as const },
  { id: 'c6', title: 'Zero waste shopping', description: 'Buy at least one item without plastic packaging.', points: 15, category: 'shopping' as const },
]

export const ACHIEVEMENTS = [
  { id: 'green-beginner', label: '🌱 Green Beginner', condition: 'Complete your first challenge', threshold: 1 },
  { id: 'carbon-warrior', label: '🌿 Carbon Warrior', condition: 'Complete 10 challenges', threshold: 10 },
  { id: 'planet-protector', label: '🌳 Planet Protector', condition: 'Reach a 7-day streak', threshold: 7 },
  { id: 'sustainability-champion', label: '♻️ Sustainability Champion', condition: 'Earn 500 points', threshold: 500 },
  { id: 'net-zero-hero', label: '🏆 Net Zero Hero', condition: 'Complete 50 challenges', threshold: 50 },
]