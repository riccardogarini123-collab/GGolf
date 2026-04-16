'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { FORMAT_LABELS, FORMAT_COLORS, type Match, type Player } from '@/lib/mock-data'

// ─── Mock current user ────────────────────────────────────────────────────────

const CURRENT_USER = {
  id: 'current-user',
  name: 'Riccardo G.',
  initials: 'RG',
  color: '#1A8C68',
  hcp: 8.4,
  rating: 4.8,
  matches: 22,
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isCurrentUser(p: Player) {
  return (p as typeof CURRENT_USER).id === CURRENT_USER.id || p.initials === CURRENT_USER.initials
}

function RatingStars({ rating }: { rating: number }) {
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  return (
    <span className="inline-flex items-center gap-[1px]">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width="11"
          height="11"
          fill={i < full ? 'var(--gold)' : i === full && half ? 'none' : 'none'}
          stroke="var(--gold)"
          strokeWidth="2"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
      <span className="text-[10px] font-semibold ml-[2px]" style={{ color: 'var(--gold)' }}>
        {rating.toFixed(1)}
      </span>
    </span>
  )
}

// ─── Tag ─────────────────────────────────────────────────────────────────────

function Tag({
  children,
  bg,
  text,
  border,
  small,
}: {
  children: React.ReactNode
  bg: string
  text: string
  border?: string
  small?: boolean
}) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full font-semibold whitespace-nowrap"
      style={{
        background: bg,
        color: text,
        border,
        fontSize: small ? '10px' : '11px',
        padding: small ? '3px 9px' : '4px 10px',
      }}
    >
      {children}
    </span>
  )
}

// ─── Detail info grid ─────────────────────────────────────────────────────────

function DetailGrid({
  match,
  playerCount,
}: {
  match: Match
  playerCount: number
}) {
  const rows = [
    { label: 'Formato', value: FORMAT_LABELS[match.format] },
    { label: 'Buche', value: `${match.holes}` },
    { label: 'HCP range', value: match.hcpRange },
    { label: 'Posti', value: `${playerCount}/${match.totalSlots} occupati` },
    { label: 'Costo', value: match.cost !== null ? `€${match.cost}/giocatore` : 'Gratuito' },
    { label: 'Tipo', value: match.isCompetitive ? 'Competitiva' : 'Amichevole' },
  ]

  return (
    <div
      className="rounded-2xl p-4 mb-5"
      style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-[13px] font-semibold" style={{ color: 'var(--text)' }}>
          Dettagli partita
        </span>
        {match.isLive ? (
          <Tag bg="var(--green-light)" text="var(--green-dark)">
            <span className="animate-pulse">●</span> Live
          </Tag>
        ) : (
          <Tag bg="var(--green-light)" text="var(--green-dark)">
            Aperta
          </Tag>
        )}
      </div>
      <div className="grid grid-cols-2 gap-y-2 gap-x-4" style={{ fontSize: 13 }}>
        {rows.map(({ label, value }) => (
          <div key={label}>
            <span style={{ color: 'var(--muted)' }}>{label}: </span>
            <strong style={{ color: 'var(--text)' }}>{value}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Player row ───────────────────────────────────────────────────────────────

function PlayerRow({
  player,
  isOrganizer,
  isCurrent,
}: {
  player: Player
  isOrganizer: boolean
  isCurrent: boolean
}) {
  return (
    <div
      className="flex items-center gap-3 px-3 py-3 transition-colors"
      style={{
        background: isCurrent ? 'var(--green-light)' : undefined,
        borderBottom: '1px solid var(--border)',
      }}
    >
      {/* Avatar */}
      <div
        className="w-[38px] h-[38px] rounded-full flex items-center justify-center text-[12px] font-semibold text-white flex-shrink-0"
        style={{ background: player.color }}
      >
        {player.initials}
      </div>

      {/* Name + meta */}
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-medium leading-tight" style={{ color: 'var(--text)' }}>
          {player.name}
          {isCurrent && (
            <span className="text-[11px] ml-1" style={{ color: 'var(--green)' }}>
              (tu)
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-[2px] flex-wrap">
          {player.hcp !== undefined && (
            <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
              HCP {player.hcp.toFixed(1)}
            </span>
          )}
          {player.rating !== undefined && <RatingStars rating={player.rating} />}
          {player.matches !== undefined && (
            <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
              · {player.matches} partite
            </span>
          )}
        </div>
      </div>

      {/* Role badge */}
      <span
        className="text-[10px] font-semibold rounded-full px-2 py-[3px] flex-shrink-0"
        style={
          isOrganizer
            ? { background: 'var(--green-light)', color: 'var(--green-dark)' }
            : { background: 'var(--bg3)', color: 'var(--muted)', border: '1px solid var(--border)' }
        }
      >
        {isOrganizer ? 'Organizzatore' : 'Confermato'}
      </span>
    </div>
  )
}

// ─── Empty slot row ───────────────────────────────────────────────────────────

function EmptySlotRow() {
  return (
    <div
      className="flex items-center gap-3 px-3 py-3 opacity-50"
      style={{ borderBottom: '1px solid var(--border)' }}
    >
      <div
        className="w-[38px] h-[38px] rounded-full flex items-center justify-center text-[18px] flex-shrink-0"
        style={{ border: '2px dashed var(--border)', color: 'var(--muted)' }}
      >
        +
      </div>
      <div>
        <div className="text-[14px]" style={{ color: 'var(--muted)' }}>
          Slot aperto
        </div>
        <div className="text-[11px]" style={{ color: 'var(--muted2)' }}>
          In attesa di un giocatore
        </div>
      </div>
    </div>
  )
}

// ─── Payment section ──────────────────────────────────────────────────────────

function PaymentSection({ match }: { match: Match }) {
  if (match.cost === null) return null
  return (
    <div className="mb-5">
      <p
        className="text-[11px] font-semibold uppercase tracking-[0.5px] mb-3"
        style={{ color: 'var(--muted)' }}
      >
        Pagamento
      </p>
      <div
        className="rounded-xl px-4 py-3 flex items-center gap-3"
        style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}
      >
        {/* Card icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--green-light)' }}
        >
          <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="20" height="20" style={{ color: 'var(--green-dark)' }}>
            <rect x="1" y="4" width="22" height="16" rx="2" />
            <line x1="1" y1="10" x2="23" y2="10" />
          </svg>
        </div>

        <div className="flex-1">
          <div className="text-[14px] font-semibold" style={{ color: 'var(--text)' }}>
            €{match.cost}
            {match.priceNote && (
              <span className="text-[12px] font-normal ml-1" style={{ color: 'var(--muted)' }}>
                · {match.priceNote}
              </span>
            )}
          </div>
          <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
            Pagamento in-app · Prossimamente
          </div>
        </div>

        <span
          className="text-[10px] font-semibold rounded-full px-2 py-1 flex-shrink-0"
          style={{ background: 'var(--bg3)', color: 'var(--muted)', border: '1px solid var(--border)' }}
        >
          Coming soon
        </span>
      </div>
    </div>
  )
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div
      className="fixed left-5 right-5 flex items-center gap-2 rounded-xl px-4 py-[13px] text-[13px] font-medium text-white z-[200]"
      style={{
        bottom: 96,
        background: 'var(--green-dark)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.3s, transform 0.3s',
        pointerEvents: 'none',
        boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
      }}
    >
      <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" width="16" height="16" style={{ flexShrink: 0 }}>
        <path d="M20 6L9 17l-5-5" />
      </svg>
      {message}
    </div>
  )
}

// ─── Leave confirm sheet ──────────────────────────────────────────────────────

function LeaveSheet({
  onConfirm,
  onCancel,
}: {
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[150] flex items-end"
      style={{ background: 'rgba(0,0,0,0.35)' }}
      onClick={onCancel}
    >
      <div
        className="w-full rounded-t-2xl p-6"
        style={{ background: 'var(--bg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div
          className="w-10 h-1 rounded-full mx-auto mb-5"
          style={{ background: 'var(--border2)' }}
        />
        <h3
          className="text-[18px] font-semibold mb-2"
          style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}
        >
          Lasciare la partita?
        </h3>
        <p className="text-[13px] mb-6" style={{ color: 'var(--muted)' }}>
          Sei sicuro? Il tuo slot tornerà disponibile per altri giocatori.
        </p>
        <button
          onClick={onConfirm}
          className="w-full py-3 rounded-xl text-[14px] font-semibold text-white mb-2"
          style={{ background: 'var(--red)', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
        >
          Lascia la partita
        </button>
        <button
          onClick={onCancel}
          className="w-full py-3 rounded-xl text-[14px] font-medium"
          style={{
            background: 'var(--bg)',
            border: '1px solid var(--border)',
            color: 'var(--text)',
            cursor: 'pointer',
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          Annulla
        </button>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function MatchDetailClient({ match }: { match: Match }) {
  const [players, setPlayers] = useState<Player[]>(match.players)
  const [showLeaveSheet, setShowLeaveSheet] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const fmtColor = FORMAT_COLORS[match.format]
  const joined = players.some(isCurrentUser)
  const emptySlots = match.totalSlots - players.length
  const isFull = emptySlots <= 0

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 2500)
  }, [])

  const handleJoin = useCallback(() => {
    if (joined || isFull) return
    setPlayers((prev) => [...prev, CURRENT_USER])
    showToast('Ti sei unito alla partita!')
  }, [joined, isFull, showToast])

  const handleLeave = useCallback(() => {
    setPlayers((prev) => prev.filter((p) => !isCurrentUser(p)))
    setShowLeaveSheet(false)
    showToast('Hai lasciato la partita.')
  }, [showToast])

  const currentEmptySlots = match.totalSlots - players.length
  const currentIsFull = currentEmptySlots <= 0

  return (
    <>
      <div style={{ background: 'var(--bg)', minHeight: '100vh', paddingBottom: 100 }}>

        {/* ── Back header ── */}
        <div
          className="flex items-center gap-3 px-5 py-3 sticky top-0 z-10"
          style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}
        >
          <Link
            href="/"
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
            style={{ border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
          >
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
          </Link>
          <div className="flex-1 min-w-0">
            <h1
              className="text-[17px] font-semibold leading-tight truncate"
              style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}
            >
              {match.course}
            </h1>
            <p className="text-[12px]" style={{ color: 'var(--muted)' }}>
              {match.dateLabel} · {match.time} · {match.holes} buche
            </p>
          </div>
          {/* Format pill in header */}
          <span
            className="text-[11px] font-semibold rounded-full px-3 py-1 flex-shrink-0"
            style={{ background: fmtColor.bg, color: fmtColor.text }}
          >
            {FORMAT_LABELS[match.format]}
          </span>
        </div>

        <div className="px-5 py-4">

          {/* ── Info tags ── */}
          <div className="flex flex-wrap gap-2 mb-5">
            <Tag bg="var(--bg2)" text="var(--muted)" border="1px solid var(--border)">
              {match.hcpRange}
            </Tag>
            {match.isCompetitive ? (
              <Tag bg="var(--purple-light)" text="var(--purple)">
                🏆 Competitiva
              </Tag>
            ) : (
              <Tag bg="var(--bg2)" text="var(--muted)" border="1px solid var(--border)">
                Amichevole
              </Tag>
            )}
            {match.isLive && (
              <Tag bg="var(--green-light)" text="var(--green-dark)">
                <span className="animate-pulse">●</span> Live
              </Tag>
            )}
            {match.extraTag && (
              <Tag
                bg={
                  match.extraTag.color === 'gold' ? 'var(--gold-light)' :
                  match.extraTag.color === 'purple' ? 'var(--purple-light)' :
                  match.extraTag.color === 'green' ? 'var(--green-light)' :
                  'var(--bg2)'
                }
                text={
                  match.extraTag.color === 'gold' ? 'var(--gold)' :
                  match.extraTag.color === 'purple' ? 'var(--purple)' :
                  match.extraTag.color === 'green' ? 'var(--green-dark)' :
                  'var(--muted)'
                }
              >
                {match.extraTag.label}
              </Tag>
            )}
          </div>

          {/* ── Detail info grid ── */}
          <DetailGrid match={match} playerCount={players.length} />

          {/* ── Players section ── */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.5px]"
                style={{ color: 'var(--muted)' }}
              >
                Giocatori
              </p>
              <span
                className="text-[12px] font-semibold"
                style={{ color: currentIsFull ? 'var(--red)' : 'var(--green-dark)' }}
              >
                {players.length}/{match.totalSlots}
              </span>
            </div>

            <div
              className="rounded-2xl overflow-hidden"
              style={{ border: '1px solid var(--border)' }}
            >
              {players.map((p, i) => (
                <PlayerRow
                  key={p.initials + i}
                  player={p}
                  isOrganizer={i === 0}
                  isCurrent={isCurrentUser(p)}
                />
              ))}
              {Array.from({ length: currentEmptySlots }).map((_, i) => (
                <EmptySlotRow key={`empty-${i}`} />
              ))}
            </div>
          </div>

          {/* ── Payment ── */}
          <PaymentSection match={match} />

          {/* ── CTA ── */}
          {match.isLive ? (
            <div
              className="w-full py-3 rounded-xl text-[14px] font-semibold text-center"
              style={{ background: 'var(--green-light)', color: 'var(--green-dark)' }}
            >
              {match.liveStatus}
            </div>

          ) : joined ? (
            <div className="flex flex-col gap-2">
              <div
                className="w-full py-3 rounded-xl text-[14px] font-semibold text-center flex items-center justify-center gap-2"
                style={{ background: 'var(--green-light)', color: 'var(--green-dark)' }}
              >
                <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" width="16" height="16">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Sei iscritto
              </div>
              <button
                onClick={() => setShowLeaveSheet(true)}
                className="w-full py-3 rounded-xl text-[14px] font-medium"
                style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  color: 'var(--muted)',
                  cursor: 'pointer',
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                Lascia la partita
              </button>
            </div>

          ) : currentIsFull ? (
            <div
              className="w-full py-3 rounded-xl text-[14px] font-semibold text-center"
              style={{ background: 'var(--bg2)', color: 'var(--muted)', border: '1px solid var(--border)' }}
            >
              Partita al completo
            </div>

          ) : (
            <div className="flex flex-col gap-2">
              <button
                onClick={handleJoin}
                className="w-full py-3 rounded-xl text-[14px] font-semibold text-white flex items-center justify-center gap-2"
                style={{
                  background: 'var(--green-dark)',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                Unisciti alla partita
                {match.cost !== null && (
                  <span className="text-[12px] opacity-80">· €{match.cost}</span>
                )}
              </button>
              <button
                onClick={() => showToast(`Contatta ${match.players[0]?.name ?? 'l\'organizzatore'} — Funzionalità chat in arrivo!`)}
                className="w-full py-3 rounded-xl text-[14px] font-medium"
                style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                  cursor: 'pointer',
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                Contatta l&apos;organizzatore
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Leave confirm bottom sheet */}
      {showLeaveSheet && (
        <LeaveSheet
          onConfirm={handleLeave}
          onCancel={() => setShowLeaveSheet(false)}
        />
      )}

      {/* Toast */}
      <Toast message={toastMessage} visible={toastVisible} />
    </>
  )
}
