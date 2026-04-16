'use client'

import { useState } from 'react'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import { useMatchStore } from '@/lib/match-store'
import {
  FORMAT_LABELS,
  FORMAT_COLORS,
  type Match,
  type MatchFormat,
} from '@/lib/mock-data'

// ─── Filter config ──────────────────────────────────────────────────────────

type FilterId = 'tutte' | 'oggi' | 'questa-settimana' | 'stableford' | 'matchplay' | '9-buche'

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'tutte', label: 'Tutte' },
  { id: 'oggi', label: 'Oggi' },
  { id: 'questa-settimana', label: 'Questa settimana' },
  { id: 'stableford', label: 'Stableford' },
  { id: 'matchplay', label: 'Matchplay' },
  { id: '9-buche', label: '9 buche' },
]

function applyFilter(matches: Match[], filter: FilterId): Match[] {
  switch (filter) {
    case 'tutte':
      return matches
    case 'oggi':
      return matches.filter((m) => m.dateFilter === 'oggi')
    case 'questa-settimana':
      return matches.filter(
        (m) => m.dateFilter === 'oggi' || m.dateFilter === 'questa-settimana'
      )
    case 'stableford':
      return matches.filter((m) => m.format === 'stableford')
    case 'matchplay':
      return matches.filter((m) => m.format === 'matchplay')
    case '9-buche':
      return matches.filter((m) => m.holes === 9)
  }
}

// ─── Tag component ───────────────────────────────────────────────────────────

type TagColor = 'green' | 'gold' | 'blue' | 'purple' | 'gray'

const TAG_STYLES: Record<TagColor, { bg: string; text: string }> = {
  green: { bg: 'var(--green-light)', text: 'var(--green-dark)' },
  gold: { bg: 'var(--gold-light)', text: 'var(--gold)' },
  blue: { bg: 'var(--blue-light)', text: 'var(--blue)' },
  purple: { bg: 'var(--purple-light)', text: 'var(--purple)' },
  gray: { bg: 'var(--bg2)', text: 'var(--muted)' },
}

function Tag({
  label,
  color,
  small,
  children,
}: {
  label?: string
  color: TagColor
  small?: boolean
  children?: React.ReactNode
}) {
  const { bg, text } = TAG_STYLES[color]
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full font-semibold tracking-[0.2px] whitespace-nowrap"
      style={{
        background: bg,
        color: text,
        fontSize: small ? '10px' : '11px',
        padding: small ? '3px 9px' : '4px 10px',
        border: color === 'gray' ? '1px solid var(--border)' : undefined,
      }}
    >
      {children}
      {label}
    </span>
  )
}

// ─── Player slot component ────────────────────────────────────────────────────

function PlayerSlot({ player }: { player?: { initials: string; color: string; name: string } }) {
  if (player) {
    return (
      <div className="flex flex-col items-center gap-[3px]" style={{ width: 44 }}>
        <div
          className="rounded-full flex items-center justify-center"
          style={{
            width: 40,
            height: 40,
            border: '2px solid var(--green)',
            background: 'var(--green-light)',
          }}
        >
          <div
            className="rounded-full flex items-center justify-center text-[12px] font-semibold text-white"
            style={{ width: 36, height: 36, background: player.color }}
          >
            {player.initials}
          </div>
        </div>
        <span
          className="text-[10px] font-medium text-center max-w-[44px] overflow-hidden text-ellipsis whitespace-nowrap"
          style={{ color: 'var(--green-dark)' }}
        >
          {player.name}
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-[3px]" style={{ width: 44 }}>
      <div
        className="rounded-full flex items-center justify-center text-[16px]"
        style={{
          width: 40,
          height: 40,
          border: '2px dashed var(--border)',
          color: 'var(--muted)',
        }}
      >
        +
      </div>
      <span className="text-[10px] text-center" style={{ color: 'var(--muted)' }}>
        Aperto
      </span>
    </div>
  )
}

// ─── Format tag helper ────────────────────────────────────────────────────────

function formatColorKey(format: MatchFormat): TagColor {
  const map: Record<MatchFormat, TagColor> = {
    stableford: 'blue',
    medal_play: 'gold',
    matchplay: 'purple',
    skins: 'gray',
    scramble: 'gray',
    best_ball: 'gray',
  }
  return map[format]
}

// ─── Match Card ───────────────────────────────────────────────────────────────

function MatchCard({ match }: { match: Match }) {
  const emptySlots = match.totalSlots - match.players.length
  const slots = [
    ...match.players,
    ...Array(emptySlots).fill(null),
  ] as (Match['players'][number] | null)[]

  return (
    <Link href={`/match/${match.id}`} style={{ textDecoration: 'none', display: 'block' }}>
      <div
        className="rounded-2xl p-4 mb-3 cursor-pointer transition-all"
        style={{
          background: 'var(--bg)',
          border: match.isLive
            ? '1.5px solid var(--green)'
            : '1px solid var(--border)',
          boxShadow: 'var(--shadow)',
        }}
      >
        {/* Top row: course + format tag */}
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 min-w-0 pr-2">
            <div
              className="text-[15px] font-semibold leading-tight"
              style={{ color: 'var(--text)' }}
            >
              {match.course}
            </div>
            <div
              className="text-[12px] flex items-center gap-[6px] mt-[3px]"
              style={{ color: 'var(--muted)' }}
            >
              {match.isLive ? (
                <>
                  <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="13" height="13">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                  {match.dateLabel} · {match.time} · {match.holes} buche
                </>
              ) : (
                <>
                  <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="13" height="13">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                  {match.dateLabel} · {match.time} · {match.holes} buche
                </>
              )}
            </div>
          </div>

          {match.isLive ? (
            <Tag color="green">
              <span className="animate-pulse">●</span> Live
            </Tag>
          ) : (
            <Tag color={formatColorKey(match.format)} label={FORMAT_LABELS[match.format]} />
          )}
        </div>

        {/* Info tags row */}
        <div className="flex flex-wrap gap-[6px] mb-[10px]">
          {!match.isLive && (
            <Tag color={formatColorKey(match.format)} label={FORMAT_LABELS[match.format]} />
          )}
          <Tag color="gray" label={match.hcpRange} />
          <Tag
            color="gray"
            label={`${match.players.length}/${match.totalSlots} giocatori`}
          />
          {match.isCompetitive && <Tag color="purple" small label="Competitivo" />}
          {match.extraTag && (
            <Tag color={match.extraTag.color} small label={match.extraTag.label} />
          )}
        </div>

        {/* Player slots */}
        <div className="flex gap-[6px] mb-3">
          {slots.map((player, i) => (
            <PlayerSlot key={i} player={player ?? undefined} />
          ))}
        </div>

        {/* Price / Live status */}
        {match.isLive ? (
          <div
            className="w-full py-3 rounded-xl text-[14px] font-semibold text-center"
            style={{
              background: 'var(--green-light)',
              color: 'var(--green-dark)',
            }}
          >
            {match.liveStatus}
          </div>
        ) : match.cost !== null ? (
          <div
            className="flex items-center justify-between pt-[10px]"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <div>
              <span
                className="text-[14px] font-semibold"
                style={{ color: 'var(--green-dark)' }}
              >
                €{match.cost}
              </span>
              <span className="text-[11px] ml-1" style={{ color: 'var(--muted)' }}>
                / giocatore
              </span>
            </div>
            {match.priceNote && (
              <Tag color="green" small label={match.priceNote} />
            )}
          </div>
        ) : null}
      </div>
    </Link>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: 'var(--green-light)' }}
      >
        <svg fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" width="32" height="32" style={{ color: 'var(--green)' }}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
      </div>
      <h3
        className="text-[16px] font-semibold mb-1"
        style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}
      >
        Nessuna partita trovata
      </h3>
      <p className="text-[13px] mb-6" style={{ color: 'var(--muted)' }}>
        Non ci sono partite con questi filtri. Sii il primo a crearne una!
      </p>
      <Link
        href="/crea"
        className="py-3 px-6 rounded-xl text-[14px] font-semibold text-white"
        style={{ background: 'var(--green-dark)' }}
      >
        Crea la prima partita
      </Link>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function FeedPage() {
  const [activeFilter, setActiveFilter] = useState<FilterId>('tutte')
  const matches = useMatchStore((s) => s.matches)
  const filtered = applyFilter(matches, activeFilter)

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'var(--bg3)', paddingBottom: 80 }}
    >
      {/* Header */}
      <div
        className="px-5 pt-3 pb-3 flex-shrink-0"
        style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="text-[24px] font-bold tracking-tight leading-none"
              style={{
                fontFamily: "'Playfair Display', serif",
                color: 'var(--green-dark)',
              }}
            >
              GreenMatch
            </h1>
            <p className="text-[13px] mt-[2px]" style={{ color: 'var(--muted)' }}>
              Community Milano · Partite aperte
            </p>
          </div>

          <div className="flex gap-2 items-center">
            {/* Notifications */}
            <Link
              href="/notifiche"
              className="w-9 h-9 rounded-full flex items-center justify-center relative transition-colors"
              style={{
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text)',
              }}
            >
              <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
              </svg>
              {/* Badge */}
              <span
                className="absolute top-[-2px] right-[-2px] w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] font-bold border-2 border-white"
                style={{ background: 'var(--red)' }}
              >
                3
              </span>
            </Link>

            {/* Profile */}
            <Link
              href="/profilo"
              className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
              style={{
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text)',
              }}
            >
              <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Filter pills */}
      <div
        className="flex gap-2 px-5 py-3 overflow-x-auto scrollbar-hide flex-shrink-0"
        style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}
      >
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setActiveFilter(f.id)}
            className="rounded-full text-[13px] font-medium whitespace-nowrap transition-all cursor-pointer"
            style={{
              padding: '8px 16px',
              border:
                activeFilter === f.id
                  ? '1px solid var(--green-dark)'
                  : '1px solid var(--border)',
              background:
                activeFilter === f.id ? 'var(--green-dark)' : 'var(--bg)',
              color: activeFilter === f.id ? 'white' : 'var(--text)',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Match list */}
      <div className="flex-1 px-5 pt-4">
        {filtered.length === 0 ? (
          <EmptyState />
        ) : (
          filtered.map((match) => <MatchCard key={match.id} match={match} />)
        )}
      </div>

      <BottomNav />
    </div>
  )
}
