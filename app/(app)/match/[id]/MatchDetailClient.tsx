'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { FORMAT_LABELS, FORMAT_COLORS, type Match, type Player } from '@/lib/mock-data'

// ─── Current user mock ────────────────────────────────────────────────────────

const CURRENT_USER: Player & { id: string } = {
  id: 'current-user',
  name: 'Riccardo G.',
  initials: 'RG',
  color: '#1A8C68',
}

// ─── Tag helper ───────────────────────────────────────────────────────────────

function Tag({
  children,
  bg,
  text,
  border,
}: {
  children: React.ReactNode
  bg: string
  text: string
  border?: string
}) {
  return (
    <span
      className="inline-flex items-center rounded-full text-[11px] font-semibold px-3 py-1"
      style={{ background: bg, color: text, border }}
    >
      {children}
    </span>
  )
}

// ─── Player row ───────────────────────────────────────────────────────────────

function PlayerRow({
  player,
  isOrganizer,
  isCurrentUser,
}: {
  player: Player
  isOrganizer: boolean
  isCurrentUser: boolean
}) {
  return (
    <div
      className="flex items-center gap-3 rounded-xl px-3 py-2 transition-all"
      style={{
        background: isCurrentUser ? 'var(--green-light)' : 'var(--bg2)',
        border: isCurrentUser
          ? '1px solid var(--green)'
          : '1px solid var(--border)',
      }}
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-semibold text-white flex-shrink-0"
        style={{ background: player.color }}
      >
        {player.initials}
      </div>
      <div className="flex-1">
        <div className="text-[14px] font-medium" style={{ color: 'var(--text)' }}>
          {player.name}
          {isCurrentUser && (
            <span className="text-[11px] ml-1" style={{ color: 'var(--green)' }}>
              (tu)
            </span>
          )}
        </div>
        <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
          {isOrganizer ? 'Organizzatore' : 'Confermato'}
        </div>
      </div>
      <span
        className="text-[10px] font-semibold rounded-full px-2 py-1"
        style={{
          background: isOrganizer
            ? 'var(--green-light)'
            : isCurrentUser
            ? 'var(--green)'
            : 'var(--bg3)',
          color: isOrganizer
            ? 'var(--green-dark)'
            : isCurrentUser
            ? 'white'
            : 'var(--muted)',
        }}
      >
        {isOrganizer ? 'Org.' : isCurrentUser ? '✓' : '★ 4.5'}
      </span>
    </div>
  )
}

// ─── Empty slot row ───────────────────────────────────────────────────────────

function EmptySlotRow() {
  return (
    <div
      className="flex items-center gap-3 rounded-xl px-3 py-2"
      style={{ background: 'var(--bg)', border: '1.5px dashed var(--border)' }}
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-[20px]"
        style={{ border: '2px dashed var(--border)', color: 'var(--muted)' }}
      >
        +
      </div>
      <span className="text-[13px]" style={{ color: 'var(--muted)' }}>
        Slot aperto
      </span>
    </div>
  )
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div
      className="fixed left-5 right-5 flex items-center gap-2 rounded-xl px-4 py-3 text-[13px] font-medium text-white z-[200] transition-all duration-300"
      style={{
        bottom: 96,
        background: 'var(--green-dark)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(10px)',
        pointerEvents: 'none',
        boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
      }}
    >
      <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" width="16" height="16" style={{ flexShrink: 0 }}>
        <path d="M20 6L9 17l-5-5" />
      </svg>
      {message}
    </div>
  )
}

// ─── Leave confirm dialog ─────────────────────────────────────────────────────

function LeaveConfirmDialog({
  onConfirm,
  onCancel,
}: {
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[150] flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.3)' }}
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-t-2xl p-6"
        style={{ background: 'var(--bg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          className="text-[18px] font-semibold mb-2"
          style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}
        >
          Lasciare la partita?
        </h3>
        <p className="text-[13px] mb-6" style={{ color: 'var(--muted)' }}>
          Sei sicuro di voler lasciare questa partita? Il tuo slot sarà di nuovo disponibile.
        </p>
        <button
          onClick={onConfirm}
          className="w-full py-3 rounded-xl text-[14px] font-semibold text-white mb-2"
          style={{ background: 'var(--red)', border: 'none', cursor: 'pointer' }}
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
          }}
        >
          Annulla
        </button>
      </div>
    </div>
  )
}

// ─── Main client component ────────────────────────────────────────────────────

export default function MatchDetailClient({ match }: { match: Match }) {
  const [players, setPlayers] = useState<Player[]>(match.players)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const fmtColor = FORMAT_COLORS[match.format]
  const joined = players.some((p) => (p as Player & { id?: string }).id === CURRENT_USER.id || p.initials === CURRENT_USER.initials)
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
    setPlayers((prev) =>
      prev.filter(
        (p) =>
          (p as Player & { id?: string }).id !== CURRENT_USER.id &&
          p.initials !== CURRENT_USER.initials
      )
    )
    setShowLeaveConfirm(false)
    showToast('Hai lasciato la partita.')
  }, [showToast])

  // Derived after state update
  const currentEmptySlots = match.totalSlots - players.length
  const currentIsFull = currentEmptySlots <= 0

  return (
    <>
      <div style={{ background: 'var(--bg)', minHeight: '100vh', paddingBottom: 100 }}>
        {/* Header */}
        <div
          className="flex items-center gap-3 px-5 py-3"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <Link
            href="/"
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ border: '1px solid var(--border)', background: 'var(--bg)' }}
          >
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
          </Link>
          <div>
            <h1
              className="text-[18px] font-semibold leading-tight"
              style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}
            >
              {match.course}
            </h1>
            <p className="text-[12px]" style={{ color: 'var(--muted)' }}>
              {match.dateLabel} · {match.time} · {match.holes} buche
            </p>
          </div>
        </div>

        <div className="px-5 py-4">
          {/* Format + info tags */}
          <div className="flex flex-wrap gap-2 mb-5">
            <Tag bg={fmtColor.bg} text={fmtColor.text}>
              {FORMAT_LABELS[match.format]}
            </Tag>
            <Tag bg="var(--bg2)" text="var(--muted)" border="1px solid var(--border)">
              {match.hcpRange}
            </Tag>
            {match.isCompetitive && (
              <Tag bg="var(--purple-light)" text="var(--purple)">
                Competitivo
              </Tag>
            )}
          </div>

          {/* Players */}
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

            <div className="flex flex-col gap-2">
              {players.map((p, i) => {
                const isCurrentUser =
                  (p as Player & { id?: string }).id === CURRENT_USER.id ||
                  p.initials === CURRENT_USER.initials
                return (
                  <PlayerRow
                    key={p.initials + i}
                    player={p}
                    isOrganizer={i === 0}
                    isCurrentUser={isCurrentUser}
                  />
                )
              })}
              {Array(currentEmptySlots)
                .fill(null)
                .map((_, i) => (
                  <EmptySlotRow key={`empty-${i}`} />
                ))}
            </div>
          </div>

          {/* Price */}
          {match.cost !== null && (
            <div
              className="rounded-xl px-4 py-3 mb-4 flex items-center justify-between"
              style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}
            >
              <div>
                <span
                  className="text-[11px] font-semibold uppercase tracking-wide"
                  style={{ color: 'var(--muted)' }}
                >
                  Costo
                </span>
                <div>
                  <span
                    className="text-[22px] font-bold"
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      color: 'var(--green-dark)',
                    }}
                  >
                    €{match.cost}
                  </span>
                  <span className="text-[12px] ml-1" style={{ color: 'var(--muted)' }}>
                    / giocatore
                  </span>
                </div>
              </div>
              {match.priceNote && (
                <span
                  className="text-[11px] font-semibold rounded-full px-3 py-1"
                  style={{ background: 'var(--green-light)', color: 'var(--green-dark)' }}
                >
                  {match.priceNote}
                </span>
              )}
            </div>
          )}

          <p className="text-[11px] text-center mb-5" style={{ color: 'var(--muted)' }}>
            Pagamento in-app · Prossimamente
          </p>

          {/* CTA */}
          {match.isLive ? (
            <div
              className="w-full py-3 rounded-xl text-[14px] font-semibold text-center"
              style={{ background: 'var(--green-light)', color: 'var(--green-dark)' }}
            >
              {match.liveStatus}
            </div>
          ) : joined ? (
            <>
              {/* Already joined */}
              <div
                className="w-full py-3 rounded-xl text-[14px] font-semibold text-center mb-2"
                style={{ background: 'var(--green-light)', color: 'var(--green-dark)' }}
              >
                Sei iscritto ✓
              </div>
              <button
                onClick={() => setShowLeaveConfirm(true)}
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
            </>
          ) : currentIsFull ? (
            <div
              className="w-full py-3 rounded-xl text-[14px] font-semibold text-center"
              style={{
                background: 'var(--bg2)',
                color: 'var(--muted)',
                border: '1px solid var(--border)',
              }}
            >
              Partita al completo
            </div>
          ) : (
            <>
              <button
                onClick={handleJoin}
                className="w-full py-3 rounded-xl text-[14px] font-semibold text-white flex items-center justify-center gap-2 mb-2"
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
            </>
          )}
        </div>
      </div>

      {/* Leave confirm dialog */}
      {showLeaveConfirm && (
        <LeaveConfirmDialog
          onConfirm={handleLeave}
          onCancel={() => setShowLeaveConfirm(false)}
        />
      )}

      {/* Toast */}
      <Toast message={toastMessage} visible={toastVisible} />
    </>
  )
}
