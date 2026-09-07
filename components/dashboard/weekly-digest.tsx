import type { WeeklyDigest as WeeklyDigestData } from '@/lib/dashboard/types'

type Props = {
  digest: WeeklyDigestData
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function WeeklyDigest({ digest }: Props) {
  const isEmpty =
    digest.stageChanges.length === 0 &&
    digest.newInterviewRounds.length === 0 &&
    digest.newQaEntries.length === 0

  return (
    <div className="nautical-card rounded-[4px] border border-(--rule) bg-card px-[22px] pt-[22px] pb-5 shadow-(--hw-shadow)">
      <h2 className="mb-4 text-sm font-bold tracking-[0.08em] text-muted-foreground uppercase">
        This week
      </h2>
      {isEmpty ? (
        <p className="text-sm text-muted-foreground">No activity in the past 7 days.</p>
      ) : (
        <ul className="flex flex-col gap-2 text-sm">
          {digest.stageChanges.map((change, i) => (
            <li key={`stage-${i}`} className="flex items-baseline gap-2">
              <span className="font-mono text-xs text-muted-foreground">{formatDate(change.enteredAt)}</span>
              <span>
                <span className="font-medium">{change.companyName}</span> moved to{' '}
                <span className="font-medium">{change.stage}</span>
              </span>
            </li>
          ))}
          {digest.newInterviewRounds.map((round, i) => (
            <li key={`round-${i}`} className="flex items-baseline gap-2">
              <span className="font-mono text-xs text-muted-foreground">{formatDate(round.createdAt)}</span>
              <span>
                New <span className="font-medium">{round.roundType}</span> round added for{' '}
                <span className="font-medium">{round.companyName}</span>
              </span>
            </li>
          ))}
          {digest.newQaEntries.map((entry) => (
            <li key={`qa-${entry.id}`} className="flex items-baseline gap-2">
              <span className="font-mono text-xs text-muted-foreground">{formatDate(entry.createdAt)}</span>
              <span>
                New {entry.kind} question added: <span className="font-medium">{entry.question}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
