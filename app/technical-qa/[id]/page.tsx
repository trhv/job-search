import { readAll } from '@/lib/technical-qa/storage'
import { TechnicalQADetailClient } from './technical-qa-detail-client'

export async function generateStaticParams() {
  if (process.env.NEXT_PUBLIC_STATIC_EXPORT !== 'true') {
    return []
  }
  const entries = await readAll()
  if (entries.length === 0) {
    return [{ id: '_empty' }]
  }
  return entries.map((entry) => ({ id: entry.id }))
}

type Props = {
  params: Promise<{ id: string }>
}

export default async function TechnicalQADetailPage({ params }: Props) {
  const { id } = await params
  return <TechnicalQADetailClient id={id} />
}
