'use client'

import { TrendingDown, Trees, DollarSign } from 'lucide-react'

interface Props {
  current: number
  future: number
  reduction: number
  money: number
  trees: number
}

export default function TwinHero(props: Props) {
  return (
    <div className="rounded-3xl p-8 border border-green-500/20 bg-gradient-to-r from-green-500/10 to-emerald-500/5">
      <h2 className="text-2xl font-bold mb-6">
        🌍 Carbon Twin Comparison
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <div className="text-sm text-muted-foreground">
            Current You
          </div>

          <div className="text-5xl font-bold text-red-400">
            {props.current.toLocaleString()}
          </div>

          <div className="text-sm">
            kg CO₂ / year
          </div>
        </div>

        <div>
          <div className="text-sm text-muted-foreground">
            Future Green You
          </div>

          <div className="text-5xl font-bold text-green-400">
            {props.future.toLocaleString()}
          </div>

          <div className="text-sm">
            kg CO₂ / year
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mt-8">
        <Metric
          icon={<TrendingDown size={18} />}
          label="CO₂ Saved"
          value={`${props.reduction.toLocaleString()} kg`}
        />

        <Metric
          icon={<DollarSign size={18} />}
          label="Money Saved"
          value={`₹${props.money.toLocaleString()}`}
        />

        <Metric
          icon={<Trees size={18} />}
          label="Trees Equivalent"
          value={`${props.trees}`}
        />
      </div>
    </div>
  )
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="bg-background/50 rounded-xl p-4 text-center">
      <div className="flex justify-center mb-2 text-green-500">
        {icon}
      </div>
      <div className="font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground">
        {label}
      </div>
    </div>
  )
}