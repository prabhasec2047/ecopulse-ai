import { NextRequest, NextResponse } from 'next/server'
import { getGeminiModel } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()
    const model = getGeminiModel()
    const prompt = `You are an EcoPulse AI sustainability expert. Generate a concise, motivating weekly sustainability report (150-200 words) for a user with these stats:
- Carbon Health Score: ${data.healthScore}/100
- Total CO₂: ${data.totalCO2} kg/year
- Green Twin potential: ${data.greenCO2} kg/year
- Challenges completed: ${data.completed}
- Current streak: ${data.streak} days
- Achievements: ${data.achievements}
- Eco Points: ${data.points}
- Weakest area: ${data.weakestArea}
- Diary entries logged: ${data.diaryCount}

Write a warm, personal, actionable summary. Include: what they did well, their biggest opportunity, one specific action for next week, and an encouraging close. Plain text only, no markdown.`

    const result = await model.generateContent(prompt)
    return NextResponse.json({ report: result.response.text() })
  } catch {
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 })
  }
}