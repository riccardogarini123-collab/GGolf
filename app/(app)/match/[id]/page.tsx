import { MOCK_MATCHES } from '@/lib/mock-data'
import { notFound } from 'next/navigation'
import MatchDetailClient from './MatchDetailClient'

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const match = MOCK_MATCHES.find((m) => m.id === id)
  if (!match) notFound()

  return <MatchDetailClient match={match} />
}
