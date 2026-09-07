import { STAGES } from '@/lib/tracker/types'
import type { Stage } from '@/lib/tracker/types'

type Props = {
  stageCounts: Record<Stage, number>
  activeCount: number
}

export function StageBreakdown({ stageCounts, activeCount }: Props) {
  return (
    <div className="nautical-card rounded-[4px] border border-(--rule) bg-card px-[22px] pt-[22px] pb-5 shadow-(--hw-shadow)">
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-bold tracking-[0.08em] text-muted-foreground uppercase">
          Pipeline
        </h2>
        <span className="font-mono text-sm text-muted-foreground">
          {activeCount} active
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STAGES.map((stage) => (
          <div key={stage} className="rounded-[2px] border border-(--rule) px-3 py-2.5 text-center">
            <div className="text-2xl font-bold tabular-nums">{stageCounts[stage]}</div>
            <div className="mt-0.5 text-[0.7rem] tracking-[0.05em] text-muted-foreground uppercase">
              {stage}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
