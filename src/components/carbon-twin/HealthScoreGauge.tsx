'use client'

interface Props {
  score: number
}

export default function HealthScoreGauge({ score }: Props) {
  const radius = 60
  const circumference = 2 * Math.PI * radius
  const progress = circumference - (score / 100) * circumference

  const color =
    score >= 70 ? '#22c55e' :
    score >= 40 ? '#f59e0b' :
    '#ef4444'

  return (
    <div className="flex flex-col items-center">
      <svg width="150" height="150">
        <circle
          cx="75"
          cy="75"
          r={radius}
          stroke="#1e293b"
          strokeWidth="12"
          fill="none"
        />
        <circle
          cx="75"
          cy="75"
          r={radius}
          stroke={color}
          strokeWidth="12"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={progress}
          strokeLinecap="round"
          transform="rotate(-90 75 75)"
        />
      </svg>

      <div className="-mt-24 text-center">
        <div className="text-3xl font-bold">{score}</div>
        <div className="text-xs text-muted-foreground">
          Carbon Health
        </div>
      </div>
    </div>
  )
}