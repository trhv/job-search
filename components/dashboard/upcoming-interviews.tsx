import Link from 'next/link'
import type { UpcomingInterview } from '@/lib/dashboard/types'

type Props = {
  interviews: UpcomingInterview[]
}

export function UpcomingInterviews({ interviews }: Props) {
  return (
    <div className="nautical-card rounded-[4px] border border-(--rule) bg-card px-[22px] pt-[22px] pb-5 shadow-(--hw-shadow)">
      <h2 className="mb-4 text-sm font-bold tracking-[0.08em] text-muted-foreground uppercase">
        Upcoming interviews (next 7 days)
      </h2>
      {interviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing scheduled this week.</p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {interviews.map((interview) => (
            <li key={interview.id}>
              <Link
                href={`/interview-prep/${interview.trackerEntryId}`}
                className="flex items-center justify-between gap-3 rounded-[2px] border border-(--rule) px-3 py-2 transition-colors hover:border-(--rule-strong)"
              >
                <div>
                  <div className="text-sm font-semibold">{interview.companyName}</div>
                  <div className="text-xs text-muted-foreground">
                    {interview.roundType}
                    {interview.roleTitle ? ` · ${interview.roleTitle}` : ''}
                  </div>
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  {new Date(interview.date).toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
