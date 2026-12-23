import { readAll } from '@/lib/tracker/storage'
import { InterviewPrepClient } from './interview-prep-client'

export async function generateStaticParams() {
  if (process.env.NEXT_PUBLIC_STATIC_EXPORT !== 'true') {
    return []
  }
  const entries = await readAll()
  if (entries.length === 0) {
    return [{ trackerEntryId: '_empty' }]
  }
  return entries.map((entry) => ({ trackerEntryId: entry.id }))
}

type Props = {
  params: Promise<{ trackerEntryId: string }>
}

export default async function InterviewPrepPage({ params }: Props) {
  const { trackerEntryId } = await params
  return <InterviewPrepClient trackerEntryId={trackerEntryId} />
}
