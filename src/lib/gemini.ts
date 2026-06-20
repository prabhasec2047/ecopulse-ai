/**
 * gemini.ts
 * Initialises the Google Gemini SDK and exports helper functions
 * used by the /api/carbon-twin and /api/ai-coach routes.
 */

import { GoogleGenerativeAI } from '@google/generative-ai'
import type { UserHabits } from '@/types'

// Single SDK instance — reused across all API calls to avoid re-initialisation
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

/** Returns the Gemini model used across the app. Centralised so the model
 *  name can be swapped in one place without touching every call site. */
export function getGeminiModel() {
  return genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' })
}

/**
 * generateCarbonTwin
 * Sends the user's lifestyle habits to Gemini and parses the structured
 * JSON response into a CarbonTwinData object.
 *
 * The prompt instructs the model to return ONLY valid JSON so we can
 * JSON.parse() directly without needing a secondary extraction step.
 */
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
  const text   = result.response.text()

  // Strip any markdown code fences the model may wrap around the JSON
  const json = text.replace(/```json|```/g, '').trim()
  return JSON.parse(json)
}

/**
 * chatWithCoach
 * Sends a multi-turn conversation to Gemini and returns the assistant reply.
 *
 * Roles convention: the UI and Zod schema use 'user' | 'assistant',
 * but the Gemini SDK expects 'user' | 'model'. The translation happens
 * here at the SDK boundary so the rest of the app stays model-agnostic.
 */
export async function chatWithCoach(
  messages: { role: 'user' | 'assistant'; content: string }[]
) {
  const model = getGeminiModel()

  const systemPrompt = `You are EcoPulse AI Sustainability Coach. 
Give concise, actionable eco-friendly advice. 
Focus on carbon reduction, sustainable habits, and environmental impact.
Keep responses under 150 words unless asked for a detailed plan.`

  // All messages except the last become the chat history
  const chat = model.startChat({
    history: messages.slice(0, -1).map(m => ({
      role: m.role === 'user' ? 'user' : 'model', // translate role
      parts: [{ text: m.content }],
    })),
    systemInstruction: systemPrompt,
  })

  // Send the latest user message and return the model's text reply
  const last   = messages[messages.length - 1]
  const result = await chat.sendMessage(last.content)
  return result.response.text()
}