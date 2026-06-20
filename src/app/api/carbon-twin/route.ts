/**
 * route.ts — POST /api/carbon-twin
 *
 * Receives the user's lifestyle habits, validates them with Zod,
 * enforces a per-IP rate limit, then calls Gemini to generate the
 * Carbon Twin data and returns it as JSON.
 *
 * Security layers applied:
 *  1. Zod schema validation — rejects malformed or out-of-range inputs
 *  2. In-memory rate limiter — max 5 requests per IP per minute
 *  3. Error boundary — Gemini or parse errors return 500, never leak stack traces
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { generateCarbonTwin } from '@/lib/gemini'

// ── Input validation schema ────────────────────────────────────────────────────
// Mirrors UserHabits but uses Zod so untrusted request bodies are rejected
// before they ever reach the AI or database.
const habitsSchema = z.object({
  transport: z.object({
    carKmPerWeek:             z.number().min(0).max(5000),
    carType:                  z.enum(['petrol', 'diesel', 'electric', 'none']),
    publicTransportKmPerWeek: z.number().min(0).max(5000),
    flightsPerYear:           z.number().min(0).max(100),
  }),
  energy: z.object({
    electricityKwhPerMonth: z.number().min(0).max(10000),
    renewableEnergy:        z.boolean(),
    naturalGasUsage:        z.enum(['low', 'medium', 'high', 'none']),
  }),
  food: z.object({
    dietType:         z.enum(['vegan', 'vegetarian', 'pescatarian', 'omnivore', 'heavy-meat']),
    foodWasteLevel:   z.enum(['low', 'medium', 'high']),
    localFoodPercent: z.number().min(0).max(100),
  }),
  shopping: z.object({
    clothingItemsPerYear: z.number().min(0).max(500),
    electronicsPerYear:   z.number().min(0).max(50),
    onlineShopping:       z.enum(['rarely', 'weekly', 'daily']),
  }),
  waste: z.object({
    recyclingHabits:   z.enum(['always', 'sometimes', 'never']),
    compostingEnabled: z.boolean(),
  }),
})

// ── Rate limiter ───────────────────────────────────────────────────────────────
// Simple in-memory store: maps IP → array of request timestamps.
// On each request, timestamps older than the window are dropped,
// then we check whether the remaining count exceeds the limit.
const rateLimitMap = new Map<string, number[]>()

function rateLimit(ip: string): boolean {
  const now        = Date.now()
  const windowMs   = 60_000 // 1-minute sliding window
  const maxRequests = 5

  const timestamps = (rateLimitMap.get(ip) ?? []).filter(t => now - t < windowMs)
  if (timestamps.length >= maxRequests) return false

  rateLimitMap.set(ip, [...timestamps, now])
  return true
}

// ── Handler ────────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  // Extract client IP from the forwarded header (set by Vercel / proxies)
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'

  if (!rateLimit(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  try {
    const body      = await req.json()
    const validated = habitsSchema.parse(body) // throws ZodError on invalid input

    const result = await generateCarbonTwin(validated)
    return NextResponse.json(result)
  } catch (err) {
    // Return field-level validation errors to help the client debug
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: err.issues },
        { status: 400 }
      )
    }

    // Log server-side but never expose internal details to the client
    console.error('Carbon twin error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}