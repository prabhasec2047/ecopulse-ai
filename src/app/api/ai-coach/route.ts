import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { chatWithCoach } from '@/lib/gemini'

const schema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(1000),
  })).max(20),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { messages } = schema.parse(body)
    const reply = await chatWithCoach(messages)
    return NextResponse.json({ reply })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}