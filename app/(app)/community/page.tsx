'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'

// ─── Mock data ────────────────────────────────────────────────────────────────

type SuggestedPlayer = {
  id: string
  name: string
  initials: string
  color: string
  coverColor: string
  hcp: number
  rating: number
  city: string
  reason: string
}

const SUGGESTED_PLAYERS: SuggestedPlayer[] = [
  { id: 'p1',  name: 'Marcos Labella',           initials: 'ML',  color: '#2563EB', coverColor: '#1e3a6e', hcp: 7.2,  rating: 4.7, city: 'Milano', reason: 'Gioca ai tuoi campi' },
  { id: 'p2',  name: 'Pier Bianchi',              initials: 'PB',  color: '#3B6D11', coverColor: '#2d5a0e', hcp: 9.1,  rating: 4.6, city: 'Milano', reason: 'HCP simile' },
  { id: 'p3',  name: 'Luel Racines',              initials: 'LR',  color: '#7C3AED', coverColor: '#4c1d95', hcp: 4.8,  rating: 4.9, city: 'Milano', reason: 'Community Milano' },
  { id: 'p4',  name: 'Massimiliano Di Giovanni',  initials: 'MG',  color: '#BA7517', coverColor: '#78480f', hcp: 15.3, rating: 4.3, city: 'Milano', reason: 'Gioca ai tuoi campi' },
  { id: 'p5',  name: 'Sara Colombo',              initials: 'SC',  color: '#E24B4A', coverColor: '#7f1d1d', hcp: 20.1, rating: 4.2, city: 'Milano', reason: 'Community Milano' },
  { id: 'p6',  name: 'Andrea Fontana',            initials: 'AF',  color: '#0891B2', coverColor: '#0c4a6e', hcp: 12.6, rating: 4.5, city: 'Milano', reason: 'HCP simile' },
  // Extra players (shown when "Vedi tutti")
  { id: 'p7',  name: 'Giulia Moretti',            initials: 'GM',  color: '#9D174D', coverColor: '#5b1234', hcp: 11.2, rating: 4.4, city: 'Milano', reason: 'Stesso campo' },
  { id: 'p8',  name: 'Lorenzo Ferri',             initials: 'LF',  color: '#047857', coverColor: '#064e3b', hcp: 6.5,  rating: 4.8, city: 'Milano', reason: 'Livello simile' },
  { id: 'p9',  name: 'Valentina Conti',           initials: 'VC',  color: '#7C3AED', coverColor: '#4c1d95', hcp: 18.7, rating: 4.1, city: 'Milano', reason: 'Amico di un amico' },
  { id: 'p10', name: 'Roberto Sala',              initials: 'RS',  color: '#B45309', coverColor: '#6b3d0f', hcp: 3.2,  rating: 4.9, city: 'Milano', reason: 'Top player Milano' },
]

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

// ─── Player card ──────────────────────────────────────────────────────────────

function PlayerCard({ player, onDismiss }: { player: SuggestedPlayer; onDismiss: (id: string) => void }) {
  const [following, setFollowing] = useState(false)

  return (
    <div
      className="rounded-2xl overflow-hidden flex flex-col"
      style={{ background: 'var(--bg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}
    >
      {/* Cover */}
      <div className="relative" style={{ height: 72, background: `linear-gradient(135deg, ${player.coverColor}, ${player.color})` }}>
        <button
          onClick={() => onDismiss(player.id)}
          className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.35)', border: 'none', cursor: 'pointer', color: 'white' }}
        >
          <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" width="12" height="12">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
        <div
          className="absolute left-1/2 -translate-x-1/2 rounded-full flex items-center justify-center text-[14px] font-semibold text-white border-[3px] border-white"
          style={{ width: 48, height: 48, bottom: -24, background: player.color, boxShadow: 'var(--shadow)' }}
        >
          {player.initials}
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col items-center pt-8 pb-3 px-2">
        <div className="text-[13px] font-semibold text-center leading-tight mb-[2px]" style={{ color: 'var(--text)' }}>
          {player.name}
        </div>
        <div className="text-[11px] text-center mb-[2px]" style={{ color: 'var(--muted)' }}>
          HCP {player.hcp.toFixed(1)} · ⭐ {player.rating.toFixed(1)}
        </div>
        <div className="text-[10px] text-center mb-3" style={{ color: 'var(--muted)' }}>
          {player.reason}
        </div>
        <button
          onClick={() => setFollowing((f) => !f)}
          className="w-full py-[7px] rounded-full text-[12px] font-semibold transition-all"
          style={{
            background: following ? 'var(--green-light)' : '#2563EB',
            color: following ? 'var(--green-dark)' : 'white',
            border: 'none',
            cursor: 'pointer',
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          {following ? 'Seguendo ✓' : 'Segui'}
        </button>
      </div>
    </div>
  )
}

// ─── Empty feed state ─────────────────────────────────────────────────────────

function EmptyFeed({ query }: { query: string }) {
  if (query) {
    return (
      <div className="flex flex-col items-center py-10 px-4 text-center">
        <svg fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" width="40" height="40" style={{ color: 'var(--muted)', marginBottom: 12 }}>
          <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
        </svg>
        <p className="text-[14px] font-medium" style={{ color: 'var(--text)' }}>Nessun giocatore trovato</p>
        <p className="text-[12px] mt-1" style={{ color: 'var(--muted)' }}>per &ldquo;{query}&rdquo;</p>
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center py-10 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3" style={{ background: 'var(--bg2)' }}>
        <svg fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" width="32" height="32" style={{ color: 'var(--muted)' }}>
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
        </svg>
      </div>
      <p className="text-[14px] font-medium mb-1" style={{ color: 'var(--text)' }}>Il feed è vuoto</p>
      <p className="text-[13px] leading-relaxed" style={{ color: 'var(--muted)' }}>
        Segui qualcuno per vedere i suoi aggiornamenti nel feed
      </p>
    </div>
  )
}

// ─── Groups tab ───────────────────────────────────────────────────────────────

function GroupsTab({ notified, onNotify }: { notified: boolean; onNotify: () => void }) {
  return (
    <div className="flex flex-col items-center py-16 px-6 text-center">
      <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5"
        style={{ background: 'var(--green-light)' }}>
        <svg fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" width="40" height="40" style={{ color: 'var(--green)' }}>
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
        </svg>
      </div>
      <h3 className="text-[18px] font-bold mb-2"
        style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}>
        I gruppi arrivano presto
      </h3>
      <p className="text-[13px] mb-6 leading-relaxed" style={{ color: 'var(--muted)' }}>
        Crea il tuo gruppo di giocatori abituali e organizza partite insieme.
      </p>
      <button
        onClick={onNotify}
        disabled={notified}
        className="px-6 py-3 rounded-xl text-[14px] font-semibold transition-all"
        style={{
          background: notified ? 'var(--green-light)' : 'var(--bg)',
          border: notified ? '1.5px solid var(--green)' : '1.5px solid var(--green-dark)',
          color: notified ? 'var(--green-dark)' : 'var(--green-dark)',
          cursor: notified ? 'default' : 'pointer',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        {notified ? 'Notifica attivata ✓' : 'Notificami'}
      </button>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CommunityPage() {
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState<'feed' | 'gruppi'>('feed')
  const [feedFilter, setFeedFilter] = useState<'tutto' | 'miei'>('tutto')
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const [showAll, setShowAll] = useState(false)
  const [groupNotified, setGroupNotified] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 2500)
  }, [])

  const visible = SUGGESTED_PLAYERS.filter(
    (p) => !dismissed.has(p.id) && (search === '' || p.name.toLowerCase().includes(search.toLowerCase()))
  )

  // First 6 are the "initial" batch; rest are the "extra" batch
  const initial = visible.filter((p) => ['p1','p2','p3','p4','p5','p6'].includes(p.id))
  const extra   = visible.filter((p) => ['p7','p8','p9','p10'].includes(p.id))
  const displayed = showAll ? [...initial, ...extra] : initial

  function dismiss(id: string) {
    setDismissed((prev) => new Set([...prev, id]))
  }

  function handleNotifyGroups() {
    setGroupNotified(true)
    showToast('Ti avviseremo quando i gruppi saranno disponibili!')
  }

  function handleFAB() {
    showToast('I post arrivano presto! Per ora segui altri giocatori per costruire la tua community.')
  }

  return (
    <div style={{ background: 'var(--bg3)', minHeight: '100vh' }}>

      {/* ── Sticky header ── */}
      <div className="sticky top-0 z-10 px-5 pt-4 pb-3"
        style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
        {/* Title row */}
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-[24px] font-bold tracking-tight"
            style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}>
            Community
          </h1>
          <Link
            href="/notifiche"
            className="w-9 h-9 rounded-full flex items-center justify-center relative"
            style={{ border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
          >
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
            </svg>
            <span
              className="absolute top-[-2px] right-[-2px] w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] font-bold border-2 border-white"
              style={{ background: 'var(--red)' }}
            >
              3
            </span>
          </Link>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16" height="16"
            className="absolute left-[14px] top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--muted)' }}>
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca giocatori..."
            className="w-full pl-10 pr-4 py-[10px] text-[14px] outline-none"
            style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, fontFamily: "'DM Sans', sans-serif", color: 'var(--text)' }}
          />
          {search && (
            <button onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16" height="16">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex p-[3px] rounded-xl"
          style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
          {(['feed', 'gruppi'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className="flex-1 py-[9px] rounded-[9px] text-[13px] transition-all"
              style={{
                background: activeTab === tab ? 'white' : 'transparent',
                color: activeTab === tab ? 'var(--green-dark)' : 'var(--muted)',
                fontWeight: activeTab === tab ? 600 : 500,
                boxShadow: activeTab === tab ? 'var(--shadow)' : 'none',
                border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
              }}
            >
              {tab === 'feed' ? 'Feed' : 'Gruppi'}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content ── */}
      {activeTab === 'gruppi' ? (
        <GroupsTab notified={groupNotified} onNotify={handleNotifyGroups} />
      ) : (
        <div className="px-5 py-4" style={{ paddingBottom: 120 }}>

          {/* Feed filter pills */}
          <div className="flex gap-2 mb-4">
            {([{ id: 'tutto', label: 'Tutto' }, { id: 'miei', label: 'I tuoi post' }] as const).map((f) => (
              <button key={f.id} onClick={() => setFeedFilter(f.id)}
                className="rounded-full text-[13px] font-medium transition-all"
                style={{
                  padding: '8px 16px',
                  background: feedFilter === f.id ? 'var(--green-dark)' : 'var(--bg)',
                  color: feedFilter === f.id ? 'white' : 'var(--text)',
                  border: feedFilter === f.id ? '1px solid var(--green-dark)' : '1px solid var(--border)',
                  cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Suggested players section */}
          {visible.length > 0 && !search && (
            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.5px]" style={{ color: 'var(--muted)' }}>
                  Inizia a seguire
                </p>
                <button
                  onClick={() => setShowAll((v) => !v)}
                  className="text-[12px] font-semibold"
                  style={{ color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  {showAll ? 'Mostra meno' : 'Vedi tutti'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {displayed.map((p) => (
                  <PlayerCard key={p.id} player={p} onDismiss={dismiss} />
                ))}
              </div>
            </div>
          )}

          {/* Search results */}
          {search && visible.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.5px] mb-3" style={{ color: 'var(--muted)' }}>
                Risultati per &ldquo;{search}&rdquo;
              </p>
              <div className="grid grid-cols-2 gap-3">
                {visible.map((p) => <PlayerCard key={p.id} player={p} onDismiss={dismiss} />)}
              </div>
            </div>
          )}

          {/* Empty state */}
          {(visible.length === 0 || (search === '' && SUGGESTED_PLAYERS.every((p) => dismissed.has(p.id)))) && (
            <EmptyFeed query={search} />
          )}

        </div>
      )}

      {/* FAB */}
      <button
        onClick={handleFAB}
        className="fixed flex items-center justify-center rounded-full text-white z-[50]"
        style={{
          width: 56,
          height: 56,
          bottom: 90,
          right: 16,
          background: 'var(--green)',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(26,140,104,0.4)',
        }}
      >
        <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" width="24" height="24">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>

      <Toast message={toastMsg} visible={toastVisible} />
    </div>
  )
}
