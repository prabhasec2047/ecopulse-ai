import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export function getGeminiModel() {
  return genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' })
}

export async function generateCarbonTwin(userData: UserHabits) {
  const model = getGeminiModel()
  const prompt = `
You are a carbon footprint expert. Analyze these habits and return ONLY valid JSON.
User habits: ${JSON.stringify(userData)}

Return this exact JSON structure:
{
  "currentTwin": {
    "totalCO2": number (kg/year),
    "breakdown": { "transport": number, "energy": number, "food": number, "shopping": number, "waste": number },
    "healthScore": number (0-100),
    "weakestArea": string,
    "strongestArea": string
  },
  "greenTwin": {
    "totalCO2": number,
    "breakdown": { "transport": number, "energy": number, "food": number, "shopping": number, "waste": number },
    "healthScore": number,
    "potentialReduction": number,
    "moneySaved": number,
    "treesEquivalent": number
  },
  "recommendations": [{ "area": string, "action": string, "impact": string }],
  "ecoDetective": { "highestSource": string, "percentage": number, "insight": string }
}`

  const result = await model.generateContent(prompt)
  const text = result.response.text()
  const json = text.replace(/```json|```/g, '').trim()
  return JSON.parse(json)
}

/**
 * Public-facing role is 'user' | 'assistant' (matches the API route's Zod
 * schema and standard chat-message conventions). Gemini's SDK expects
 * 'user' | 'model', so we translate right here at the SDK boundary.
 */
export async function chatWithCoach(messages: { role: 'user' | 'assistant'; content: string }[]) {
  const model = getGeminiModel()
  const systemPrompt = `You are EcoPulse AI Sustainability Coach. 
Give concise, actionable eco-friendly advice. 
Focus on carbon reduction, sustainable habits, and environmental impact.
Keep responses under 150 words unless asked for a detailed plan.`

  const chat = model.startChat({
    history: messages.slice(0, -1).map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
    systemInstruction: systemPrompt,
  })

  const last = messages[messages.length - 1]
  const result = await chat.sendMessage(last.content)
  return result.response.text()
}