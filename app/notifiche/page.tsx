'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'

// ─── Types ────────────────────────────────────────────────────────────────────

type NotifType = 'score_approval' | 'match_invite' | 'score_approved' | 'ranking_change' | 'new_follower'

type Notifica = {
  id: string
  type: NotifType
  title: string
  description: string
  time: string
  read: boolean
  player?: string
  playerInitials?: string
  playerColor?: string
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const INITIAL_NOTIFICHE: Notifica[] = [
  {
    id: 'n1',
    type: 'score_approval',
    title: 'Score da approvare',
    description: 'Sofia Rossi ha inserito uno score al Barlassina CC — Approva o rifiuta',
    time: '2 ore fa',
    read: false,
    player: 'Sofia Rossi',
    playerInitials: 'SR',
    playerColor: '#7C3AED',
  },
  {
    id: 'n2',
    type: 'match_invite',
    title: 'Invito a una partita',
    description: 'Luca Colombo ti ha invitato a una partita al Golf Club Milano · Sab 12 apr · 09:00',
    time: '4 ore fa',
    read: false,
    player: 'Luca Colombo',
    playerInitials: 'LC',
    playerColor: '#2563EB',
  },
  {
    id: 'n3',
    type: 'score_approved',
    title: 'Score approvato',
    description: 'Il tuo score al Barlassina CC è stato approvato (+85 rating)',
    time: 'Ieri',
    read: false,
  },
  {
    id: 'n4',
    type: 'ranking_change',
    title: 'Sei salito in classifica!',
    description: 'Sei salito alla posizione #5 nella classifica mensile di Milano',
    time: 'Ieri',
    read: true,
  },
  {
    id: 'n5',
    type: 'new_follower',
    title: 'Nuovo follower',
    description: 'Marco Alberti ha iniziato a seguirti',
    time: '2 giorni fa',
    read: true,
    player: 'Marco Alberti',
    playerInitials: 'MA',
    playerColor: '#7C3AED',
  },
  {
    id: 'n6',
    type: 'score_approval',
    title: 'Score da approvare',
    description: 'Paolo Bianchi ha inserito uno score al Golf Club Milano — Approva o rifiuta',
    time: '3 giorni fa',
    read: true,
    player: 'Paolo Bianchi',
    playerInitials: 'PB',
    playerColor: '#3B6D11',
  },
]

// ─── Icon per tipo notifica ───────────────────────────────────────────────────

function NotifIcon({ type }: { type: NotifType }) {
  if (type === 'score_approval' || type === 'score_approved') {
    return (
      <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: type === 'score_approved' ? 'var(--green-light)' : 'var(--gold-light)' }}>
        <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18"
          style={{ color: type === 'score_approved' ? 'var(--green-dark)' : 'var(--gold)' }}>
          <path d="M9 12l2 2 4-4M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2z" />
        </svg>
      </div>
    )
  }
  if (type === 'match_invite') {
    return (
      <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: 'var(--blue-light)' }}>
        <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18"
          style={{ color: 'var(--blue)' }}>
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
        </svg>
      </div>
    )
  }
  if (type === 'ranking_change') {
    return (
      <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: 'var(--gold-light)' }}>
        <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18"
          style={{ color: 'var(--gold)' }}>
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      </div>
    )
  }
  // new_follower
  return (
    <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
      style={{ background: 'var(--green-light)' }}>
      <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18"
        style={{ color: 'var(--green-dark)' }}>
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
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

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function NotifichePage() {
  const router = useRouter()
  const [notifiche, setNotifiche] = useState<Notifica[]>(INITIAL_NOTIFICHE)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 2500)
  }, [])

  const unreadCount = notifiche.filter((n) => !n.read).length

  function markAllRead() {
    setNotifiche((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  function approve(id: string) {
    setNotifiche((prev) => prev.filter((n) => n.id !== id))
    showToast('Score approvato!')
  }

  function reject(id: string) {
    setNotifiche((prev) => prev.filter((n) => n.id !== id))
    showToast('Score rifiutato.')
  }

  function joinMatch(id: string) {
    setNotifiche((prev) => prev.filter((n) => n.id !== id))
    showToast('Ti sei unito alla partita!')
    router.push('/')
  }

  function declineMatch(id: string) {
    setNotifiche((prev) => prev.filter((n) => n.id !== id))
    showToast('Invito declinato.')
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg3)', paddingBottom: 80 }}>

      {/* Header */}
      <div
        className="px-5 pt-4 pb-3 flex-shrink-0 flex items-center justify-between"
        style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="22" height="22"
            style={{ color: 'var(--green-dark)' }}>
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
          </svg>
          <h1
            className="text-[22px] font-bold tracking-tight"
            style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}
          >
            Notifiche
          </h1>
          {unreadCount > 0 && (
            <span
              className="px-[7px] py-[2px] rounded-full text-[11px] font-bold text-white"
              style={{ background: 'var(--red)' }}
            >
              {unreadCount}
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-[12px] font-medium"
            style={{ color: 'var(--green-dark)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Segna tutte lette
          </button>
        )}
      </div>

      {/* List */}
      <div className="flex-1 px-4 pt-3">
        {notifiche.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'var(--bg2)' }}
            >
              <svg fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" width="32" height="32"
                style={{ color: 'var(--muted)' }}>
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
              </svg>
            </div>
            <p className="text-[16px] font-semibold mb-1"
              style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}>
              Nessuna nuova notifica
            </p>
            <p className="text-[13px]" style={{ color: 'var(--muted)' }}>
              Sei in pari con tutte le notifiche!
            </p>
          </div>
        ) : (
          notifiche.map((n) => (
            <div
              key={n.id}
              className="rounded-2xl mb-3 overflow-hidden"
              style={{
                background: n.read ? 'var(--bg)' : 'var(--green-light)',
                border: n.read ? '1px solid var(--border)' : '1px solid var(--green)',
              }}
            >
              <div className="flex items-start gap-3 p-4">
                <NotifIcon type={n.type} />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="text-[14px] font-semibold leading-tight"
                      style={{ color: 'var(--text)' }}
                    >
                      {n.title}
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {!n.read && (
                        <span
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ background: 'var(--green-dark)' }}
                        />
                      )}
                      <span className="text-[11px] whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                        {n.time}
                      </span>
                    </div>
                  </div>
                  <p className="text-[12px] mt-[3px] leading-relaxed" style={{ color: 'var(--muted)' }}>
                    {n.description}
                  </p>

                  {/* Inline actions */}
                  {n.type === 'score_approval' && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => reject(n.id)}
                        className="flex-1 py-[7px] rounded-full text-[12px] font-semibold"
                        style={{ background: 'var(--red-light)', color: 'var(--red)', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
                      >
                        Rifiuta ✗
                      </button>
                      <button
                        onClick={() => approve(n.id)}
                        className="flex-1 py-[7px] rounded-full text-[12px] font-semibold"
                        style={{ background: 'var(--green-light)', color: 'var(--green-dark)', border: '1px solid var(--green)', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
                      >
                        Approva ✓
                      </button>
                    </div>
                  )}

                  {n.type === 'match_invite' && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => declineMatch(n.id)}
                        className="flex-1 py-[7px] rounded-full text-[12px] font-semibold"
                        style={{ background: 'var(--bg2)', color: 'var(--muted)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
                      >
                        Declina
                      </button>
                      <button
                        onClick={() => joinMatch(n.id)}
                        className="flex-1 py-[7px] rounded-full text-[12px] font-semibold text-white"
                        style={{ background: 'var(--green-dark)', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
                      >
                        Unisciti
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <BottomNav />
      <Toast message={toastMsg} visible={toastVisible} />
    </div>
  )
}
