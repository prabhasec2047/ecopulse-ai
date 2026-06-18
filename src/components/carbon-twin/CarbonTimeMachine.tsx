'use client'

interface Props {
  current: number
  future: number
}

export default function CarbonTimeMachine({
  current,
  future,
}: Props) {
  const oneMonth = Math.round(
    current - (current - future) * 0.1
  )

  const sixMonths = Math.round(
    current - (current - future) * 0.5
  )

  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <h3 className="font-semibold mb-4">
        ⏳ Carbon Time Machine
      </h3>

      <div className="space-y-4">
        <TimelineItem label="Today" value={current} />
        <TimelineItem label="1 Month" value={oneMonth} />
        <TimelineItem label="6 Months" value={sixMonths} />
        <TimelineItem label="1 Year" value={future} />
      </div>
    </div>
  )
}

function TimelineItem({
  label,
  value,
}: {
  label: string
  value: number
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-3 h-3 rounded-full bg-green-500" />
      <div className="flex-1">{label}</div>
      <div className="font-semibold">
        {value.toLocaleString()} kg
      </div>
    </div>
  )
}