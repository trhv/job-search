import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Tip',
}

export default function TipDetailLayout({ children }: LayoutProps<'/tips/[id]'>) {
  return children
}
