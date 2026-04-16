'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { FORMAT_LABELS, FORMAT_COLORS, type MatchFormat } from '@/lib/mock-data'

// ─── Mock current user ────────────────────────────────────────────────────────

const USER_DEFAULT = {
  name: 'Riccardo Garini',
  initials: 'RG',
  color: '#1A8C68',
  city: 'Milano',
  memberSince: 'Mar 2026',
  hcp: 8.4,
  ratingPoints: 1440,
  rating: 4.8,
  reviewCount: 47,
  approvedPercent: 96,
  totalMatches: 32,
  totalCourses: 8,
  wins: 12,
}

// ─── Past matches ─────────────────────────────────────────────────────────────

const ALL_PAST_MATCHES: {
  course: string
  date: string
  format: MatchFormat
  result: string
  resultColor: string
}[] = [
  { course: 'Golf Club Milano',  date: '2 apr',  format: 'stableford', result: '38 pts · 1° posto',   resultColor: 'var(--gold)' },
  { course: 'Le Rovedine',       date: '28 mar', format: 'medal_play', result: '74 colpi · 3° posto', resultColor: 'var(--muted)' },
  { course: 'Barlassina',        date: '22 mar', format: 'matchplay',  result: 'Vinto 3&2',           resultColor: 'var(--green-dark)' },
  { course: 'Molinetto',         date: '15 mar', format: 'scramble',   result: '62 colpi · 2° posto', resultColor: 'var(--muted)' },
  { course: 'Carimate',          date: '8 mar',  format: 'stableford', result: '35 pts · 4° posto',   resultColor: 'var(--muted)' },
  { course: 'Monza Golf Club',   date: '1 mar',  format: 'medal_play', result: '79 colpi · 2° posto', resultColor: 'var(--muted)' },
  { course: 'Golf dei Laghi',    date: '22 feb', format: 'stableford', result: '41 pts · 1° posto',   resultColor: 'var(--gold)' },
  { course: 'Golf Club Milano',  date: '14 feb', format: 'matchplay',  result: 'Perso 2&1',           resultColor: 'var(--red)' },
  { course: 'Barlassina',        date: '7 feb',  format: 'scramble',   result: '58 colpi · 1° posto', resultColor: 'var(--gold)' },
  { course: 'Le Rovedine',       date: '1 feb',  format: 'stableford', result: '33 pts · 5° posto',   resultColor: 'var(--muted)' },
]

// ─── Level config ─────────────────────────────────────────────────────────────

const LEVELS = [
  { label: 'Principiante', range: '19-36', min: 19, max: 36 },
  { label: 'Amatore',      range: '13-18', min: 13, max: 18 },
  { label: 'Intermedio',   range: '7-12',  min: 7,  max: 12 },
  { label: 'Avanzato',     range: '3-6',   min: 3,  max: 6  },
  { label: 'Pro',          range: '0-2',   min: 0,  max: 2  },
]

function getLevel(hcp: number): string {
  for (const l of LEVELS) {
    if (hcp >= l.min && hcp <= l.max) return l.label
  }
  if (hcp > 36) return 'Principiante'
  return 'Pro'
}

function getLevelProgress(hcp: number): { percent: number; nextLevel: string; delta: number } {
  const current = LEVELS.find((l) => hcp >= l.min && hcp <= l.max)
  if (!current) return { percent: 100, nextLevel: 'Pro', delta: 0 }
  const total = current.max - current.min
  const progress = current.max - hcp
  const percent = total > 0 ? Math.round((progress / total) * 100) : 100
  const nextIdx = LEVELS.indexOf(current) + 1
  const next = LEVELS[nextIdx]
  const delta = next ? +(hcp - next.max).toFixed(1) : 0
  return { percent, nextLevel: next?.label ?? 'Pro', delta }
}

// ─── Rating stars ─────────────────────────────────────────────────────────────

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-[3px]">
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.min(1, Math.max(0, rating - (i - 1)))
        return (
          <svg key={i} width="20" height="20" viewBox="0 0 24 24">
            <defs>
              <linearGradient id={`star-prof-${i}`}>
                <stop offset={`${fill * 100}%`} stopColor="#F59E0B" />
                <stop offset={`${fill * 100}%`} stopColor="#E5E7EB" />
              </linearGradient>
            </defs>
            <polygon
              points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
              fill={`url(#star-prof-${i})`}
              stroke="#F59E0B"
              strokeWidth="0.5"
            />
          </svg>
        )
      })}
    </div>
  )
}

// ─── Stat card ────────────────────────────────────────────────────────────────

function StatCard({ icon, value, label, valueColor }: {
  icon: React.ReactNode; value: string; label: string; valueColor?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-[6px] rounded-xl p-4"
      style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
      <div style={{ color: 'var(--muted)' }}>{icon}</div>
      <span className="text-[24px] font-bold leading-none"
        style={{ fontFamily: "'Playfair Display', serif", color: valueColor ?? 'var(--text)' }}>
        {value}
      </span>
      <span className="text-[12px]" style={{ color: 'var(--muted)' }}>{label}</span>
    </div>
  )
}

// ─── Format tag ───────────────────────────────────────────────────────────────

function FormatTag({ format }: { format: MatchFormat }) {
  const colors = FORMAT_COLORS[format]
  return (
    <span className="inline-flex items-center rounded-full text-[11px] font-semibold px-[10px] py-[3px] whitespace-nowrap"
      style={{ background: colors.bg, color: colors.text }}>
      {FORMAT_LABELS[format]}
    </span>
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

// ─── PRO Modal ────────────────────────────────────────────────────────────────

function ProModal({ onClose }: { onClose: () => void }) {
  const PRO_FEATURES = [
    'Statistiche avanzate e grafici',
    'Analisi tendenze HCP nel tempo',
    'Confronto giocatori della community',
    'Prenotazione tee time prioritaria',
    'Nessuna pubblicità',
  ]

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.5)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-[20px] overflow-hidden"
        style={{ background: 'var(--bg)', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="p-5 relative"
          style={{ background: 'linear-gradient(135deg, var(--green-dark) 0%, var(--green-mid) 100%)' }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', color: 'white' }}
          >
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16" height="16">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          <div className="flex items-center gap-2 mb-1">
            <svg fill="#F59E0B" viewBox="0 0 24 24" width="22" height="22">
              <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" />
            </svg>
            <span className="text-[18px] font-bold text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}>
              GreenMatch PRO
            </span>
          </div>
          <div className="text-[24px] font-bold text-white">
            €9,99
            <span className="text-[14px] font-normal opacity-80">/mese</span>
          </div>
        </div>

        {/* Features */}
        <div className="p-5">
          <p className="text-[13px] font-semibold uppercase tracking-[0.3px] mb-3"
            style={{ color: 'var(--muted)' }}>
            Incluso nel PRO
          </p>
          <ul className="flex flex-col gap-[10px] mb-5">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--green-light)' }}>
                  <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" width="12" height="12"
                    style={{ color: 'var(--green-dark)' }}>
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
                <span className="text-[13px]" style={{ color: 'var(--text)' }}>{f}</span>
              </li>
            ))}
          </ul>

          <button
            disabled
            className="w-full py-3 rounded-xl text-[14px] font-semibold"
            style={{
              background: 'var(--bg2)',
              border: '1px solid var(--border)',
              color: 'var(--muted)',
              cursor: 'not-allowed',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Prossimamente
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function ProfiloPage() {
  const router = useRouter()

  // user state (for edit mode)
  const [user, setUser] = useState(USER_DEFAULT)
  const [editing, setEditing] = useState(false)
  const [editDraft, setEditDraft] = useState({ name: USER_DEFAULT.name, city: USER_DEFAULT.city, hcp: USER_DEFAULT.hcp })

  // UI state
  const [showAllMatches, setShowAllMatches] = useState(false)
  const [showProModal, setShowProModal] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 2500)
  }, [])

  const level = getLevel(user.hcp)
  const { percent, nextLevel, delta } = getLevelProgress(user.hcp)
  const winRate = ((user.wins / user.totalMatches) * 100).toFixed(1)

  const displayedMatches = showAllMatches ? ALL_PAST_MATCHES : ALL_PAST_MATCHES.slice(0, 5)

  function startEdit() {
    setEditDraft({ name: user.name, city: user.city, hcp: user.hcp })
    setEditing(true)
  }

  function cancelEdit() {
    setEditing(false)
  }

  function saveEdit() {
    setUser((prev) => ({
      ...prev,
      name: editDraft.name,
      city: editDraft.city,
      hcp: editDraft.hcp,
    }))
    setEditing(false)
    showToast('Profilo aggiornato')
  }

  async function handleLogout() {
    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch {
      // ignore
    }
    router.push('/login')
  }

  return (
    <>
      <div className="flex flex-col" style={{ background: 'var(--bg3)', minHeight: '100vh' }}>

        {/* Header */}
        <div
          className="px-5 pt-4 pb-3 flex-shrink-0 flex items-center justify-between"
          style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}
        >
          <h1 className="text-[24px] font-bold tracking-tight"
            style={{ fontFamily: "'Playfair Display', serif", color: 'var(--green-dark)' }}>
            Profilo
          </h1>
          {!editing ? (
            <button
              onClick={startEdit}
              className="flex items-center gap-[6px] rounded-lg px-3 py-[7px] text-[13px] font-medium transition-colors"
              style={{ border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
            >
              <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="15" height="15">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Modifica
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={cancelEdit}
                className="rounded-lg px-3 py-[7px] text-[13px] font-medium"
                style={{ border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--muted)', cursor: 'pointer' }}
              >
                Annulla
              </button>
              <button
                onClick={saveEdit}
                className="rounded-lg px-3 py-[7px] text-[13px] font-semibold text-white"
                style={{ background: 'var(--green-dark)', border: 'none', cursor: 'pointer' }}
              >
                Salva
              </button>
            </div>
          )}
        </div>

        <div className="px-4 pt-4 flex flex-col gap-4" style={{ paddingBottom: 24 }}>

          {/* Profile card */}
          <div className="rounded-2xl p-5"
            style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <div className="rounded-full flex items-center justify-center text-white font-bold text-[22px] flex-shrink-0"
                style={{ width: 80, height: 80, background: user.color, fontFamily: "'DM Sans', sans-serif" }}>
                {user.initials}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    {editing ? (
                      <input
                        type="text"
                        value={editDraft.name}
                        onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))}
                        className="w-full text-[18px] font-bold rounded-lg px-2 py-1 mb-1"
                        style={{ border: '1.5px solid var(--green)', background: 'var(--bg2)', color: 'var(--text)', fontFamily: "'DM Sans', sans-serif", outline: 'none' }}
                      />
                    ) : (
                      <div className="text-[20px] font-bold leading-tight"
                        style={{ fontFamily: "'DM Sans', sans-serif", color: 'var(--text)' }}>
                        {user.name}
                      </div>
                    )}
                    <div className="text-[13px] mt-[2px] flex items-center gap-1" style={{ color: 'var(--muted)' }}>
                      {editing ? (
                        <input
                          type="text"
                          value={editDraft.city}
                          onChange={(e) => setEditDraft((d) => ({ ...d, city: e.target.value }))}
                          className="text-[13px] rounded-lg px-2 py-[3px]"
                          style={{ border: '1px solid var(--border)', background: 'var(--bg2)', color: 'var(--text)', fontFamily: "'DM Sans', sans-serif", outline: 'none', width: 100 }}
                        />
                      ) : (
                        user.city
                      )}
                      {!editing && <> · Membro da {user.memberSince}</>}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-[15px] font-bold"
                      style={{ fontFamily: "'Playfair Display', serif", color: 'var(--green-dark)' }}>
                      {user.ratingPoints}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--muted)' }}>pts</div>
                  </div>
                </div>

                {/* Badges / HCP edit */}
                <div className="flex gap-2 mt-3 flex-wrap items-center">
                  {editing ? (
                    <>
                      <span className="text-[12px] font-semibold" style={{ color: 'var(--muted)' }}>HCP</span>
                      <input
                        type="number"
                        step={0.1}
                        min={0}
                        max={54}
                        value={editDraft.hcp}
                        onChange={(e) => setEditDraft((d) => ({ ...d, hcp: parseFloat(e.target.value) || 0 }))}
                        className="text-[13px] rounded-lg px-2 py-[3px]"
                        style={{ border: '1.5px solid var(--green)', background: 'var(--bg2)', color: 'var(--text)', fontFamily: "'DM Sans', sans-serif", outline: 'none', width: 64 }}
                      />
                      <span className="inline-flex items-center rounded-full text-[12px] font-semibold px-[10px] py-[4px]"
                        style={{ background: '#EEF2FF', color: 'var(--blue)' }}>
                        {getLevel(editDraft.hcp)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center rounded-full text-[12px] font-semibold px-[10px] py-[4px]"
                        style={{ background: 'var(--green-light)', color: 'var(--green-dark)' }}>
                        HCP {user.hcp}
                      </span>
                      <span className="inline-flex items-center rounded-full text-[12px] font-semibold px-[10px] py-[4px]"
                        style={{ background: '#EEF2FF', color: 'var(--blue)' }}>
                        {level}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Level progress card */}
          <div className="rounded-2xl p-4"
            style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[14px] font-semibold" style={{ color: 'var(--text)' }}>Il tuo livello</span>
              <span className="inline-flex items-center rounded-full text-[11px] font-semibold px-[10px] py-[3px]"
                style={{ background: 'var(--green-light)', color: 'var(--green-dark)' }}>
                {level}
              </span>
            </div>

            <div className="flex justify-between mb-2">
              {LEVELS.map((l) => (
                <div key={l.label} className="flex flex-col items-center gap-[2px]" style={{ flex: 1 }}>
                  <span className="text-[10px] font-medium text-center leading-tight"
                    style={{ color: l.label === level ? 'var(--green-dark)' : 'var(--muted)', fontWeight: l.label === level ? 700 : 500 }}>
                    {l.label}
                  </span>
                  <span className="text-[9px]" style={{ color: 'var(--muted)' }}>{l.range}</span>
                </div>
              ))}
            </div>

            <div className="w-full rounded-full overflow-hidden" style={{ height: 8, background: 'var(--border)' }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${percent}%`, background: 'var(--green)' }} />
            </div>

            <div className="mt-2 text-[13px]" style={{ color: 'var(--muted)' }}>
              HCP {user.hcp} — Ancora {delta} punti per {nextLevel}
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon={<svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="3" /><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg>}
              value={String(user.totalMatches)}
              label="Partite"
            />
            <StatCard
              icon={<svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="20" height="20"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>}
              value={String(user.totalCourses)}
              label="Campi"
            />
            <StatCard
              icon={<svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="20" height="20"><path d="M6 9H4.5a2.5 2.5 0 010-5H6" /><path d="M18 9h1.5a2.5 2.5 0 010 5H18" /><path d="M4 22h16M12 2v20" /></svg>}
              value={String(user.wins)}
              label="Vittorie"
              valueColor="var(--gold)"
            />
            <StatCard
              icon={<svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="20" height="20"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>}
              value={`${winRate}%`}
              label="Win rate"
            />
          </div>

          {/* Rating card */}
          <div className="rounded-2xl p-5"
            style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
            <div className="text-[14px] font-semibold mb-3" style={{ color: 'var(--text)' }}>
              Rating giocatore
            </div>
            <div className="flex items-center gap-3 mb-3">
              <RatingStars rating={user.rating} />
              <span className="text-[22px] font-bold"
                style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}>
                {user.rating}
              </span>
            </div>
            <div className="text-[13px] mb-3" style={{ color: 'var(--muted)' }}>
              {user.rating} su 5.0 · {user.reviewCount} recensioni
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 rounded-full overflow-hidden" style={{ height: 7, background: 'var(--border)' }}>
                <div className="h-full rounded-full" style={{ width: `${user.approvedPercent}%`, background: 'var(--green)' }} />
              </div>
              <span className="text-[12px] font-medium whitespace-nowrap" style={{ color: 'var(--green-dark)' }}>
                {user.approvedPercent}% score approvati
              </span>
            </div>
          </div>

          {/* Past matches */}
          <div className="rounded-2xl overflow-hidden"
            style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: '1px solid var(--border)' }}>
              <span className="text-[14px] font-semibold" style={{ color: 'var(--text)' }}>
                Ultime partite
              </span>
              <button
                onClick={() => setShowAllMatches((v) => !v)}
                className="text-[13px] font-medium"
                style={{ color: 'var(--green-dark)', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                {showAllMatches ? 'Mostra meno' : 'Vedi tutte'}
              </button>
            </div>

            {displayedMatches.map((m, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-5 py-[14px]"
                style={{ borderBottom: i < displayedMatches.length - 1 ? '1px solid var(--border)' : undefined }}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-medium leading-tight" style={{ color: 'var(--text)' }}>
                    {m.course}
                  </div>
                  <div className="text-[12px] mt-[2px]" style={{ color: 'var(--muted)' }}>{m.date}</div>
                </div>
                <FormatTag format={m.format} />
                <div className="text-[13px] font-semibold text-right whitespace-nowrap"
                  style={{ color: m.resultColor, minWidth: 90 }}>
                  {m.result}
                </div>
              </div>
            ))}
          </div>

          {/* PRO banner */}
          <div className="rounded-2xl p-5"
            style={{ background: 'linear-gradient(135deg, var(--green-dark) 0%, var(--green-mid) 100%)' }}>
            <div className="flex items-center gap-2 mb-2">
              <svg fill="#F59E0B" viewBox="0 0 24 24" width="20" height="20">
                <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" />
              </svg>
              <span className="text-[15px] font-bold text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}>
                GreenMatch PRO
              </span>
              <span className="inline-flex items-center rounded-full text-[10px] font-bold px-[8px] py-[2px] ml-1"
                style={{ background: '#F59E0B', color: '#fff' }}>
                PRO
              </span>
            </div>
            <p className="text-[13px] mb-4" style={{ color: 'rgba(255,255,255,0.8)' }}>
              Statistiche avanzate, analisi tendenze, confronto giocatori
            </p>
            <div className="flex items-center justify-between">
              <span className="text-[18px] font-bold text-white">
                €9,99<span className="text-[13px] font-normal opacity-80">/mese</span>
              </span>
              <button
                onClick={() => setShowProModal(true)}
                className="px-5 py-2 rounded-xl text-[13px] font-semibold text-white transition-opacity"
                style={{ border: '1.5px solid rgba(255,255,255,0.7)', background: 'transparent', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
              >
                Scopri PRO
              </button>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full py-[14px] rounded-xl text-[14px] font-semibold transition-colors"
            style={{ background: 'transparent', border: '1.5px solid var(--red)', color: 'var(--red)', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
          >
            Esci
          </button>

        </div>
      </div>

      {/* PRO Modal */}
      {showProModal && <ProModal onClose={() => setShowProModal(false)} />}

      <Toast message={toastMsg} visible={toastVisible} />
    </>
  )
}
