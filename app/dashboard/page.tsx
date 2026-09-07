'use client'

import { useEffect, useState } from 'react'
import { StageBreakdown } from '@/components/dashboard/stage-breakdown'
import { UpcomingInterviews } from '@/components/dashboard/upcoming-interviews'
import { WeeklyDigest } from '@/components/dashboard/weekly-digest'
import type { DashboardSummary } from '@/lib/dashboard/types'

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => res.json())
      .then(setSummary)
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pipeline overview and recent activity.
        </p>
      </div>

      {loading || !summary ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="flex flex-col gap-5">
          <StageBreakdown stageCounts={summary.stageCounts} activeCount={summary.activeCount} />
          <UpcomingInterviews interviews={summary.upcomingInterviews} />
          <WeeklyDigest digest={summary.weeklyDigest} />
        </div>
      )}
    </main>
  )
}
