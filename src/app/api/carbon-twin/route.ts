import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { generateCarbonTwin } from '@/lib/gemini'

const habitsSchema = z.object({
  transport: z.object({
    carKmPerWeek: z.number().min(0).max(5000),
    carType: z.enum(['petrol', 'diesel', 'electric', 'none']),
    publicTransportKmPerWeek: z.number().min(0).max(5000),
    flightsPerYear: z.number().min(0).max(100),
  }),
  energy: z.object({
    electricityKwhPerMonth: z.number().min(0).max(10000),
    renewableEnergy: z.boolean(),
    naturalGasUsage: z.enum(['low', 'medium', 'high', 'none']),
  }),
  food: z.object({
    dietType: z.enum(['vegan', 'vegetarian', 'pescatarian', 'omnivore', 'heavy-meat']),
    foodWasteLevel: z.enum(['low', 'medium', 'high']),
    localFoodPercent: z.number().min(0).max(100),
  }),
  shopping: z.object({
    clothingItemsPerYear: z.number().min(0).max(500),
    electronicsPerYear: z.number().min(0).max(50),
    onlineShopping: z.enum(['rarely', 'weekly', 'daily']),
  }),
  waste: z.object({
    recyclingHabits: z.enum(['always', 'sometimes', 'never']),
    compostingEnabled: z.boolean(),
  }),
})

const rateLimitMap = new Map<string, number[]>()

function rateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 60_000
  const maxRequests = 5
  const timestamps = (rateLimitMap.get(ip) || []).filter(t => now - t < windowMs)
  if (timestamps.length >= maxRequests) return false
  rateLimitMap.set(ip, [...timestamps, now])
  return true
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  try {
    const body = await req.json()
    const validated = habitsSchema.parse(body)
    const result = await generateCarbonTwin(validated)
    return NextResponse.json(result)
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: err.issues}, { status: 400 })
    }
    console.error('Carbon twin error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}