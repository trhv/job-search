import { NextResponse } from 'next/server'
import { getByCompanyName, upsertResearch } from '@/lib/company-research/service'

type Params = { params: Promise<{ companyName: string }> }

export async function GET(_request: Request, { params }: Params) {
  const { companyName } = await params
  const research = await getByCompanyName(companyName)
  return NextResponse.json(research)
}

export async function PUT(request: Request, { params }: Params) {
  const { companyName } = await params
  const { notes } = (await request.json()) as { notes: string }
  const research = await upsertResearch(companyName, notes)
  return NextResponse.json(research)
}
