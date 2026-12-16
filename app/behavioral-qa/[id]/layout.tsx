import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Behavioral Question',
}

export default function BehavioralQADetailLayout({
  children,
}: LayoutProps<'/behavioral-qa/[id]'>) {
  return children
}
