'use client'

import { useState, useCallback, useRef } from 'react'

// ─── Types & data ─────────────────────────────────────────────────────────────

type Player = {
  id: string
  name: string
  initials: string
  color: string
  hcp: number
  points: number
  wins: number
  winRate: number
  birdiePercent: number
  trend: 'up' | 'down' | 'same'
  isCurrentUser?: boolean
}

type Couple = {
  id: string
  names: string
  initials: [string, string]
  colors: [string, string]
  points: number
  wins: number
  trend: 'up' | 'down' | 'same'
}

const PLAYERS: Player[] = [
  { id: 'p1', name: 'Marco Alberti',       initials: 'MA', color: '#7C3AED', hcp: 8.7,  points: 1580, wins: 21, winRate: 52.5, birdiePercent: 18.2, trend: 'up' },
  { id: 'p2', name: 'Sofia Rossi',          initials: 'SR', color: '#7C3AED', hcp: 6.1,  points: 1520, wins: 18, winRate: 47.4, birdiePercent: 21.1, trend: 'up' },
  { id: 'p3', name: 'Gianni Torres',        initials: 'GT', color: '#1A8C68', hcp: 4.2,  points: 1490, wins: 16, winRate: 44.4, birdiePercent: 24.0, trend: 'down' },
  { id: 'p4', name: 'Luca Colombo',         initials: 'LC', color: '#2563EB', hcp: 12.3, points: 1470, wins: 14, winRate: 41.2, birdiePercent: 10.8, trend: 'up' },
  { id: 'p5', name: 'Riccardo G.',          initials: 'RG', color: '#1A8C68', hcp: 8.4,  points: 1440, wins: 12, winRate: 37.5, birdiePercent: 14.6, trend: 'up',   isCurrentUser: true },
  { id: 'p6', name: 'Elena Amato',          initials: 'EA', color: '#BA7517', hcp: 7.3,  points: 1410, wins: 11, winRate: 35.5, birdiePercent: 13.9, trend: 'down' },
  { id: 'p7', name: 'Paolo Bianchi',        initials: 'PB', color: '#3B6D11', hcp: 9.8,  points: 1385, wins: 10, winRate: 32.3, birdiePercent: 11.2, trend: 'same' },
  { id: 'p8', name: 'Vittorio Conti',       initials: 'VC', color: '#993556', hcp: 3.4,  points: 1350, wins: 9,  winRate: 29.0, birdiePercent: 26.5, trend: 'down' },
  { id: 'p9', name: 'Federica Romano',      initials: 'FR', color: '#3B6D11', hcp: 11.2, points: 1320, wins: 8,  winRate: 27.6, birdiePercent: 9.3,  trend: 'up' },
  { id: 'p10',name: 'Andrea Fontana',       initials: 'AF', color: '#0891B2', hcp: 12.6, points: 1290, wins: 7,  winRate: 25.0, birdiePercent: 8.7,  trend: 'same' },
  { id: 'p11',name: 'Sara Colombo',         initials: 'SC', color: '#E24B4A', hcp: 20.1, points: 1265, wins: 6,  winRate: 22.2, birdiePercent: 5.1,  trend: 'down' },
  { id: 'p12',name: 'Pier Bianchi',         initials: 'PB2',color: '#0EA5E9', hcp: 9.1,  points: 1240, wins: 5,  winRate: 19.2, birdiePercent: 10.0, trend: 'up' },
]

const COUPLES: Couple[] = [
  { id: 'c1', names: 'Alberti & Colombo',  initials: ['MA','LC'], colors: ['#7C3AED','#2563EB'], points: 2980, wins: 14, trend: 'up' },
  { id: 'c2', names: 'Rossi & Torres',      initials: ['SR','GT'], colors: ['#7C3AED','#1A8C68'], points: 2870, wins: 12, trend: 'up' },
  { id: 'c3', names: 'Amato & Bianchi',     initials: ['EA','PB'], colors: ['#BA7517','#3B6D11'], points: 2710, wins: 9,  trend: 'down' },
  { id: 'c4', names: 'Romano & Fontana',    initials: ['FR','AF'], colors: ['#3B6D11','#0891B2'], points: 2540, wins: 7,  trend: 'same' },
  { id: 'c5', names: 'Conti & Colombo',     initials: ['VC','SC'], colors: ['#993556','#E24B4A'], points: 2390, wins: 5,  trend: 'down' },
]

type SortKey = 'points' | 'hcp' | 'winRate' | 'birdiePercent'
type LbTab = 'individuale' | 'coppie' | 'vittorie'
type ScoreTab = 'miei' | 'approvare' | 'recenti'

// ─── Hole types ───────────────────────────────────────────────────────────────

type HoleResult = { hole: number; par: number; strokes: number; points: number }

type MyScore = {
  id: string
  course: string
  date: string
  format: string
  formatColor: { bg: string; text: string }
  totalStrokes: number
  totalPoints: number
  status: 'approved' | 'pending'
  approvals: number
  totalApprovals: number
  ratingDelta: number
  holes: HoleResult[]
}

type PendingScore = {
  id: string
  player: string
  initials: string
  color: string
  hcp: number
  course: string
  date: string
  totalStrokes: number
  approvals: number
  total: number
  dismissed?: boolean
}

const MY_SCORES: MyScore[] = [
  {
    id: 's1',
    course: 'Golf Club Milano · Brughiera',
    date: '29 mar',
    format: 'Stableford',
    formatColor: { bg: 'var(--blue-light)', text: 'var(--blue)' },
    totalStrokes: 78,
    totalPoints: 38,
    status: 'approved',
    approvals: 3,
    totalApprovals: 3,
    ratingDelta: 120,
    holes: [
      { hole: 1, par: 4, strokes: 4, points: 2 },
      { hole: 2, par: 3, strokes: 3, points: 2 },
      { hole: 3, par: 5, strokes: 4, points: 3 },
      { hole: 4, par: 4, strokes: 5, points: 1 },
      { hole: 5, par: 4, strokes: 4, points: 2 },
      { hole: 6, par: 3, strokes: 2, points: 4 },
      { hole: 7, par: 5, strokes: 6, points: 1 },
      { hole: 8, par: 4, strokes: 4, points: 2 },
      { hole: 9, par: 4, strokes: 5, points: 1 },
    ],
  },
  {
    id: 's2',
    course: 'Barlassina Country Club',
    date: '22 mar',
    format: 'Medal Play',
    formatColor: { bg: 'var(--gold-light)', text: 'var(--gold)' },
    totalStrokes: 40,
    totalPoints: 21,
    status: 'approved',
    approvals: 2,
    totalApprovals: 2,
    ratingDelta: 85,
    holes: [
      { hole: 1, par: 4, strokes: 5, points: 0 },
      { hole: 2, par: 3, strokes: 3, points: 2 },
      { hole: 3, par: 5, strokes: 5, points: 2 },
      { hole: 4, par: 4, strokes: 4, points: 2 },
      { hole: 5, par: 4, strokes: 5, points: 1 },
      { hole: 6, par: 3, strokes: 3, points: 2 },
      { hole: 7, par: 5, strokes: 6, points: 1 },
      { hole: 8, par: 4, strokes: 4, points: 2 },
      { hole: 9, par: 4, strokes: 5, points: 1 },
    ],
  },
  {
    id: 's3',
    course: 'Le Rovedine Golf Club',
    date: '14 mar',
    format: 'Stableford',
    formatColor: { bg: 'var(--blue-light)', text: 'var(--blue)' },
    totalStrokes: 82,
    totalPoints: 34,
    status: 'pending',
    approvals: 1,
    totalApprovals: 3,
    ratingDelta: 0,
    holes: [
      { hole: 1, par: 4, strokes: 5, points: 1 },
      { hole: 2, par: 3, strokes: 3, points: 2 },
      { hole: 3, par: 5, strokes: 6, points: 1 },
      { hole: 4, par: 4, strokes: 4, points: 2 },
      { hole: 5, par: 4, strokes: 5, points: 1 },
      { hole: 6, par: 3, strokes: 4, points: 0 },
      { hole: 7, par: 5, strokes: 5, points: 2 },
      { hole: 8, par: 4, strokes: 6, points: 0 },
      { hole: 9, par: 4, strokes: 4, points: 2 },
    ],
  },
  {
    id: 's4',
    course: 'Monza Golf Club',
    date: '5 mar',
    format: 'Matchplay',
    formatColor: { bg: 'var(--purple-light)', text: 'var(--purple)' },
    totalStrokes: 76,
    totalPoints: 41,
    status: 'approved',
    approvals: 3,
    totalApprovals: 3,
    ratingDelta: 155,
    holes: [
      { hole: 1, par: 4, strokes: 3, points: 3 },
      { hole: 2, par: 3, strokes: 3, points: 2 },
      { hole: 3, par: 5, strokes: 5, points: 2 },
      { hole: 4, par: 4, strokes: 4, points: 2 },
      { hole: 5, par: 4, strokes: 3, points: 3 },
      { hole: 6, par: 3, strokes: 3, points: 2 },
      { hole: 7, par: 5, strokes: 5, points: 2 },
      { hole: 8, par: 4, strokes: 5, points: 1 },
      { hole: 9, par: 4, strokes: 5, points: 1 },
    ],
  },
]

const PENDING_SCORES: PendingScore[] = [
  { id: 'ps1', player: 'Sofia Rossi',   initials: 'SR', color: '#7C3AED', hcp: 6.1,  course: 'Barlassina CC',         date: 'Oggi', totalStrokes: 37, approvals: 1, total: 3 },
  { id: 'ps2', player: 'Luca Colombo',  initials: 'LC', color: '#2563EB', hcp: 12.3, course: 'Le Rovedine',            date: 'Ieri', totalStrokes: 38, approvals: 2, total: 3 },
  { id: 'ps3', player: 'Paolo Bianchi', initials: 'PB', color: '#3B6D11', hcp: 9.8,  course: 'Golf Club Milano',       date: '30 mar', totalStrokes: 42, approvals: 0, total: 2 },
]

const RECENT_SCORES = [
  { id: 'r1', player: 'Gianni Torres',   initials: 'GT', color: '#1A8C68', course: 'Le Rovedine',      date: 'Oggi',   pts: 41, format: 'Stableford' },
  { id: 'r2', player: 'Marco Alberti',   initials: 'MA', color: '#7C3AED', course: 'GC Milano',        date: 'Ieri',   pts: 39, format: 'Stableford' },
  { id: 'r3', player: 'Elena Amato',     initials: 'EA', color: '#BA7517', course: 'Barlassina CC',    date: '30 mar', pts: 35, format: 'Medal Play' },
  { id: 'r4', player: 'Sofia Rossi',     initials: 'SR', color: '#7C3AED', course: 'Monza GC',         date: '29 mar', pts: 37, format: 'Matchplay' },
  { id: 'r5', player: 'Federica Romano', initials: 'FR', color: '#3B6D11', course: 'Golf dei Laghi',   date: '28 mar', pts: 30, format: 'Scramble' },
]

// ─── Sorting ──────────────────────────────────────────────────────────────────

function sortedPlayers(players: Player[], key: SortKey): Player[] {
  return [...players].sort((a, b) => {
    if (key === 'hcp') return a.hcp - b.hcp
    if (key === 'points') return b.points - a.points
    if (key === 'winRate') return b.winRate - a.winRate
    return b.birdiePercent - a.birdiePercent
  })
}

// ─── Hole result coloring ─────────────────────────────────────────────────────

function holeStyle(h: HoleResult): { bg: string; text: string; label: string } {
  const diff = h.strokes - h.par
  if (diff <= -2) return { bg: 'var(--gold-light)', text: 'var(--gold)', label: 'Eagle' }
  if (diff === -1) return { bg: 'var(--green-light)', text: 'var(--green-dark)', label: 'Birdie' }
  if (diff === 0)  return { bg: 'var(--bg2)', text: 'var(--text)', label: 'Par' }
  return { bg: 'var(--red-light)', text: 'var(--red)', label: 'Bogey' }
}

// ─── Small reusable atoms ─────────────────────────────────────────────────────

function Avatar({ initials, color, size = 36 }: { initials: string; color: string; size?: number }) {
  return (
    <div
      className="rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0"
      style={{ width: size, height: size, background: color, fontSize: size * 0.33 }}
    >
      {initials}
    </div>
  )
}

function Badge({ children, bg, text }: { children: React.ReactNode; bg: string; text: string }) {
  return (
    <span
      className="inline-flex items-center rounded-full text-[10px] font-semibold px-[8px] py-[3px]"
      style={{ background: bg, color: text }}
    >
      {children}
    </span>
  )
}

function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div
      className="fixed left-5 right-5 flex items-center gap-2 rounded-xl px-4 py-[13px] text-[13px] font-medium text-white z-[300]"
      style={{
        bottom: 90,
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

// ─── Rank medal ───────────────────────────────────────────────────────────────

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-[20px] leading-none">🥇</span>
  if (rank === 2) return <span className="text-[20px] leading-none">🥈</span>
  if (rank === 3) return <span className="text-[20px] leading-none">🥉</span>
  return (
    <span className="text-[13px] font-semibold w-7 text-center" style={{ color: 'var(--muted)' }}>
      #{rank}
    </span>
  )
}

// ─── Trend icon ───────────────────────────────────────────────────────────────

function Trend({ dir }: { dir: 'up' | 'down' | 'same' }) {
  if (dir === 'up')   return <span className="text-[11px] font-bold" style={{ color: 'var(--green)' }}>▲</span>
  if (dir === 'down') return <span className="text-[11px] font-bold" style={{ color: 'var(--red)' }}>▼</span>
  return <span className="text-[11px]" style={{ color: 'var(--muted)' }}>—</span>
}

// ─── Leaderboard row ──────────────────────────────────────────────────────────

function LbRow({ player, rank, metric }: { player: Player; rank: number; metric: SortKey }) {
  const metricVal =
    metric === 'points' ? `${player.points} pts` :
    metric === 'hcp'    ? `HCP ${player.hcp.toFixed(1)}` :
    metric === 'winRate'? `${player.winRate}%` :
    `${player.birdiePercent}%`

  return (
    <div
      className="flex items-center gap-3 px-4 py-3"
      style={{
        background: player.isCurrentUser ? 'var(--green-light)' : undefined,
        borderBottom: '1px solid var(--border)',
        borderRadius: player.isCurrentUser ? 12 : 0,
        margin: player.isCurrentUser ? '4px 0' : 0,
      }}
    >
      <div className="w-7 flex items-center justify-center flex-shrink-0">
        <RankBadge rank={rank} />
      </div>
      <Avatar initials={player.initials} color={player.color} size={36} />
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-medium leading-tight" style={{ color: 'var(--text)' }}>
          {player.name}
          {player.isCurrentUser && (
            <span className="text-[11px] ml-1" style={{ color: 'var(--green)' }}>(Tu)</span>
          )}
        </div>
        <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
          HCP {player.hcp.toFixed(1)} · {player.wins} vittorie
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <div className="text-[14px] font-bold" style={{ color: 'var(--green-dark)' }}>{metricVal}</div>
        <div className="flex items-center justify-end gap-1 mt-[1px]">
          <Trend dir={player.trend} />
        </div>
      </div>
    </div>
  )
}

// ─── My score card ────────────────────────────────────────────────────────────

function MyScoreCard({ score }: { score: MyScore }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      className="rounded-2xl mb-3 overflow-hidden"
      style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}
    >
      <button
        className="w-full text-left px-4 py-3"
        onClick={() => setExpanded((e) => !e)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="text-[14px] font-semibold" style={{ color: 'var(--text)' }}>{score.course}</div>
            <div className="text-[11px] mt-[2px]" style={{ color: 'var(--muted)' }}>
              {score.date} · {score.holes.length} buche
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 ml-2">
            <span
              className="text-[11px] font-semibold rounded-full px-[8px] py-[3px]"
              style={{ background: score.formatColor.bg, color: score.formatColor.text }}
            >
              {score.format}
            </span>
            {score.status === 'approved'
              ? <Badge bg="var(--green-light)" text="var(--green-dark)">✓ Approvato</Badge>
              : <Badge bg="var(--gold-light)" text="var(--gold)">{score.approvals}/{score.totalApprovals} approv.</Badge>
            }
          </div>
        </div>
        <div className="flex items-center justify-between mt-2">
          <div>
            <span
              className="text-[20px] font-bold"
              style={{ fontFamily: "'Playfair Display', serif", color: score.status === 'approved' ? 'var(--green-dark)' : 'var(--text)' }}
            >
              {score.totalPoints} pts
            </span>
            <span className="text-[12px] ml-1" style={{ color: 'var(--muted)' }}>Lordo {score.totalStrokes}</span>
          </div>
          {score.ratingDelta > 0 && (
            <Badge bg="var(--green-light)" text="var(--green-dark)">+{score.ratingDelta} rating</Badge>
          )}
          <svg
            fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16" height="16"
            style={{ color: 'var(--muted)', transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
      </button>

      {/* Expanded hole grid */}
      {expanded && (
        <div className="px-4 pb-4">
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div
              className="grid text-[10px] font-semibold uppercase tracking-wide mb-1"
              style={{ gridTemplateColumns: '28px 1fr 1fr 1fr', color: 'var(--muted)', gap: 4 }}
            >
              <span>#</span><span>Par</span><span>Colpi</span><span>Punti</span>
            </div>
            {score.holes.map((h) => {
              const s = holeStyle(h)
              return (
                <div
                  key={h.hole}
                  className="grid rounded-lg mb-[3px] px-1 py-[5px] text-[12px] font-medium"
                  style={{ gridTemplateColumns: '28px 1fr 1fr 1fr', background: s.bg, color: s.text, gap: 4 }}
                >
                  <span className="font-semibold">{h.hole}</span>
                  <span>{h.par}</span>
                  <span>{h.strokes}</span>
                  <span>{h.points}</span>
                </div>
              )
            })}
            <div
              className="flex justify-between items-center mt-2 pt-2"
              style={{ borderTop: '1px solid var(--border)' }}
            >
              <span className="text-[12px] font-semibold" style={{ color: 'var(--muted)' }}>Totale</span>
              <div className="flex gap-3">
                <span className="text-[13px] font-bold" style={{ color: 'var(--text)' }}>
                  {score.totalStrokes} colpi
                </span>
                <span className="text-[13px] font-bold" style={{ color: 'var(--green-dark)' }}>
                  {score.totalPoints} pts
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Pending approval card ────────────────────────────────────────────────────

function PendingCard({
  score,
  onApprove,
  onReject,
}: {
  score: PendingScore
  onApprove: (id: string) => void
  onReject: (id: string) => void
}) {
  return (
    <div
      className="rounded-2xl p-4 mb-3"
      style={{ background: 'var(--bg2)', border: '1.5px solid var(--gold)' }}
    >
      <div className="flex items-center gap-3 mb-3">
        <Avatar initials={score.initials} color={score.color} size={36} />
        <div className="flex-1">
          <div className="text-[14px] font-medium" style={{ color: 'var(--text)' }}>{score.player}</div>
          <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
            HCP {score.hcp} · {score.course} · {score.date}
          </div>
        </div>
        <Badge bg="var(--gold-light)" text="var(--gold)">Da approvare</Badge>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[11px]" style={{ color: 'var(--muted)' }}>Approvazioni</span>
          <span className="text-[11px] font-semibold" style={{ color: 'var(--gold)' }}>
            {score.approvals}/{score.total}
          </span>
        </div>
        <div className="rounded-full overflow-hidden" style={{ height: 4, background: 'var(--border)' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${(score.approvals / score.total) * 100}%`, background: 'var(--gold)' }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[20px] font-bold" style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}>
          {score.totalStrokes} colpi
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => onReject(score.id)}
            className="px-4 py-[7px] rounded-full text-[12px] font-semibold"
            style={{ background: 'var(--red-light)', color: 'var(--red)', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
          >
            Rifiuta ✗
          </button>
          <button
            onClick={() => onApprove(score.id)}
            className="px-4 py-[7px] rounded-full text-[12px] font-semibold"
            style={{ background: 'var(--green-light)', color: 'var(--green-dark)', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
          >
            Approva ✓
          </button>
        </div>
      </div>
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
    <div className="fixed inset-0 z-[300] flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="w-full max-w-sm rounded-[20px] overflow-hidden"
        style={{ background: 'var(--bg)', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
        onClick={(e) => e.stopPropagation()}>
        <div className="p-5 relative"
          style={{ background: 'linear-gradient(135deg, var(--green-dark) 0%, var(--green-mid) 100%)' }}>
          <button onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', color: 'white' }}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16" height="16">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          <div className="flex items-center gap-2 mb-1">
            <svg fill="#F59E0B" viewBox="0 0 24 24" width="22" height="22">
              <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" />
            </svg>
            <span className="text-[18px] font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
              GreenMatch PRO
            </span>
          </div>
          <div className="text-[24px] font-bold text-white">
            €9,99<span className="text-[14px] font-normal opacity-80">/mese</span>
          </div>
        </div>
        <div className="p-5">
          <p className="text-[13px] font-semibold uppercase tracking-[0.3px] mb-3" style={{ color: 'var(--muted)' }}>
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
          <button disabled className="w-full py-3 rounded-xl text-[14px] font-semibold"
            style={{ background: 'var(--bg2)', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'not-allowed', fontFamily: "'DM Sans', sans-serif" }}>
            Prossimamente
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Score insert form ────────────────────────────────────────────────────────

const COURSES_LIST = [
  'Golf Club Milano · Brughiera',
  'Le Rovedine Golf Club',
  'Barlassina Country Club',
  'Molinetto Country Club',
  'Golf Club Carimate',
  'Monza Golf Club',
]

const DEFAULT_PARS_9 = [4, 3, 5, 4, 4, 3, 5, 4, 4]

type InsertHole = { hole: number; par: number; strokes: number }

function calcStableford(strokes: number, par: number): number {
  const diff = strokes - par
  if (diff <= -2) return 4
  if (diff === -1) return 3
  if (diff === 0)  return 2
  if (diff === 1)  return 1
  return 0
}

function holeRowBg(strokes: number, par: number): { bg: string; text: string } {
  const diff = strokes - par
  if (diff <= -2) return { bg: 'var(--gold-light)',   text: 'var(--gold)' }
  if (diff === -1) return { bg: 'var(--green-light)', text: 'var(--green-dark)' }
  if (diff === 0)  return { bg: 'var(--bg2)',         text: 'var(--text)' }
  return { bg: 'var(--red-light)', text: 'var(--red)' }
}

function ScoreInsertForm({ onCancel, onSubmit }: { onCancel: () => void; onSubmit: (score: MyScore) => void }) {
  const [step, setStep] = useState<1 | 2>(1)
  const [course, setCourse] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [format, setFormat] = useState('Stableford')
  const [holes, setHoles] = useState<InsertHole[]>(
    DEFAULT_PARS_9.map((par, i) => ({ hole: i + 1, par, strokes: par }))
  )

  function setStrokes(holeIdx: number, delta: number) {
    setHoles((prev) => prev.map((h, i) => {
      if (i !== holeIdx) return h
      const next = Math.max(1, Math.min(12, h.strokes + delta))
      return { ...h, strokes: next }
    }))
  }

  function setPar(holeIdx: number, val: number) {
    setHoles((prev) => prev.map((h, i) => i === holeIdx ? { ...h, par: val } : h))
  }

  const totalStrokes = holes.reduce((s, h) => s + h.strokes, 0)
  const totalPoints  = holes.reduce((s, h) => s + calcStableford(h.strokes, h.par), 0)

  const FORMAT_COLOR_MAP: Record<string, { bg: string; text: string }> = {
    'Stableford': { bg: 'var(--blue-light)', text: 'var(--blue)' },
    'Medal Play': { bg: 'var(--gold-light)', text: 'var(--gold)' },
    'Matchplay':  { bg: 'var(--purple-light)', text: 'var(--purple)' },
    'Scramble':   { bg: 'var(--bg2)', text: 'var(--muted)' },
  }

  function handleSubmit() {
    const newScore: MyScore = {
      id: `new-${Date.now()}`,
      course: course || 'Campo sconosciuto',
      date: new Date(date).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }),
      format,
      formatColor: FORMAT_COLOR_MAP[format] ?? { bg: 'var(--bg2)', text: 'var(--muted)' },
      totalStrokes,
      totalPoints,
      status: 'pending',
      approvals: 0,
      totalApprovals: 3,
      ratingDelta: 0,
      holes: holes.map((h) => ({ ...h, points: calcStableford(h.strokes, h.par) })),
    }
    onSubmit(newScore)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '10px 12px',
    fontSize: 14,
    fontFamily: "'DM Sans', sans-serif",
    color: 'var(--text)',
    outline: 'none',
  }

  if (step === 1) {
    return (
      <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-hide flex flex-col gap-4" style={{ paddingBottom: 24 }}>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.3px] mb-2" style={{ color: 'var(--muted)' }}>Campo</p>
          <select value={course} onChange={(e) => setCourse(e.target.value)} style={inputStyle}>
            <option value="">Seleziona un campo…</option>
            {COURSES_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.3px] mb-2" style={{ color: 'var(--muted)' }}>Data</p>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.3px] mb-2" style={{ color: 'var(--muted)' }}>Formato</p>
          <div className="flex flex-wrap gap-2">
            {Object.keys(FORMAT_COLOR_MAP).map((f) => {
              const c = FORMAT_COLOR_MAP[f]
              return (
                <button key={f} onClick={() => setFormat(f)}
                  className="px-[14px] py-2 rounded-xl text-[13px] font-medium transition-all"
                  style={{
                    border: format === f ? 'none' : '1px solid var(--border)',
                    background: format === f ? c.text : 'var(--bg)',
                    color: format === f ? 'white' : 'var(--text)',
                    cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                  }}>
                  {f}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex gap-3 mt-2">
          <button onClick={onCancel} className="flex-1 py-3 rounded-xl text-[14px] font-medium"
            style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
            Annulla
          </button>
          <button onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl text-[14px] font-semibold text-white"
            style={{ background: 'var(--green-dark)', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
            Avanti →
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto px-5 py-3 scrollbar-hide flex flex-col" style={{ paddingBottom: 24 }}>
      {/* Header row */}
      <div className="grid text-[11px] font-semibold uppercase tracking-wide mb-1 px-1"
        style={{ gridTemplateColumns: '28px 60px 1fr 60px', color: 'var(--muted)', gap: 6 }}>
        <span>#</span><span>Par</span><span>Colpi</span><span className="text-right">Pts</span>
      </div>

      {holes.map((h, i) => {
        const pts = calcStableford(h.strokes, h.par)
        const { bg, text } = holeRowBg(h.strokes, h.par)
        return (
          <div key={h.hole}
            className="grid rounded-lg mb-[4px] px-1 py-[6px] items-center"
            style={{ gridTemplateColumns: '28px 60px 1fr 60px', background: bg, gap: 6 }}>
            <span className="text-[12px] font-semibold" style={{ color: text }}>{h.hole}</span>
            {/* Par selector */}
            <select
              value={h.par}
              onChange={(e) => setPar(i, parseInt(e.target.value))}
              className="text-[12px] rounded-md px-1 py-[3px]"
              style={{ background: 'rgba(255,255,255,0.6)', border: 'none', color: text, fontFamily: "'DM Sans', sans-serif", outline: 'none', width: 50 }}
            >
              {[3,4,5].map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
            {/* Strokes stepper */}
            <div className="flex items-center gap-1">
              <button onClick={() => setStrokes(i, -1)}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[14px] font-bold"
                style={{ background: 'rgba(255,255,255,0.5)', border: 'none', cursor: 'pointer', color: text, lineHeight: 1 }}>
                −
              </button>
              <span className="w-5 text-center text-[13px] font-bold" style={{ color: text }}>{h.strokes}</span>
              <button onClick={() => setStrokes(i, 1)}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[14px] font-bold"
                style={{ background: 'rgba(255,255,255,0.5)', border: 'none', cursor: 'pointer', color: text, lineHeight: 1 }}>
                +
              </button>
            </div>
            <span className="text-[13px] font-bold text-right" style={{ color: text }}>{pts}</span>
          </div>
        )
      })}

      {/* Totals */}
      <div className="flex justify-between items-center mt-3 pt-3 px-1"
        style={{ borderTop: '1px solid var(--border)' }}>
        <span className="text-[13px] font-semibold" style={{ color: 'var(--muted)' }}>Totale</span>
        <div className="flex gap-4">
          <span className="text-[14px] font-bold" style={{ color: 'var(--text)' }}>{totalStrokes} colpi</span>
          <span className="text-[14px] font-bold" style={{ color: 'var(--green-dark)' }}>{totalPoints} pts</span>
        </div>
      </div>

      <div className="flex gap-3 mt-4">
        <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl text-[14px] font-medium"
          style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
          ← Indietro
        </button>
        <button onClick={handleSubmit} className="flex-1 py-3 rounded-xl text-[14px] font-semibold text-white"
          style={{ background: 'var(--green-dark)', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
          Invia score
        </button>
      </div>
    </div>
  )
}

// ─── Score bottom sheet ───────────────────────────────────────────────────────

function ScoreSheet({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [activeTab, setActiveTab] = useState<ScoreTab>('miei')
  const [pending, setPending] = useState<PendingScore[]>(PENDING_SCORES)
  const [myScores, setMyScores] = useState<MyScore[]>(MY_SCORES)
  const [inserting, setInserting] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 2500)
  }, [])

  function approve(id: string) {
    setPending((prev) => prev.filter((p) => p.id !== id))
    showToast('Score approvato!')
  }
  function reject(id: string) {
    setPending((prev) => prev.filter((p) => p.id !== id))
    showToast('Score rifiutato.')
  }

  function handleScoreSubmit(score: MyScore) {
    setMyScores((prev) => [score, ...prev])
    setInserting(false)
    setActiveTab('miei')
    showToast('Score inviato — in attesa di approvazione')
  }

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-[100]"
        style={{
          background: 'rgba(0,0,0,0.5)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.3s',
        }}
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        className="fixed left-0 right-0 bottom-0 z-[110] flex flex-col"
        style={{
          height: '85vh',
          background: 'var(--bg)',
          borderRadius: '20px 20px 0 0',
          boxShadow: '0 -8px 32px rgba(0,0,0,0.15)',
          transform: open ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 0.3s ease-out',
        }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 rounded-full" style={{ background: 'var(--border2)' }} />
        </div>

        {/* Sheet header */}
        <div
          className="flex items-center justify-between px-5 py-3 flex-shrink-0"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <h2 className="text-[18px] font-semibold" style={{ color: 'var(--text)' }}>
            Il mio Score
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: 'var(--bg2)', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}
          >
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16" height="16">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs — hidden when inserting */}
        {!inserting && (
          <div className="flex gap-0 px-5 pt-3 flex-shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
            {([
              { id: 'miei' as const, label: 'I miei score' },
              { id: 'approvare' as const, label: 'Da approvare', count: pending.length },
              { id: 'recenti' as const, label: 'Recenti' },
            ]).map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className="pb-3 mr-5 text-[13px] font-medium relative"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: activeTab === t.id ? 'var(--green-dark)' : 'var(--muted)',
                  fontWeight: activeTab === t.id ? 600 : 500,
                  fontFamily: "'DM Sans', sans-serif",
                  borderBottom: activeTab === t.id ? '2px solid var(--green-dark)' : '2px solid transparent',
                  marginBottom: -1,
                }}
              >
                {t.label}
                {t.count !== undefined && t.count > 0 && (
                  <span
                    className="ml-1 px-[5px] py-[1px] rounded-full text-[9px] font-bold text-white"
                    style={{ background: 'var(--red)' }}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Insert score button — hidden when form is open */}
        {!inserting && (
          <div className="px-5 pt-3 flex-shrink-0">
            <button
              onClick={() => setInserting(true)}
              className="w-full py-[11px] rounded-xl text-[14px] font-semibold text-white flex items-center justify-center gap-2"
              style={{ background: 'var(--green-dark)', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
            >
              <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16" height="16">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Inserisci nuovo score
            </button>
          </div>
        )}

        {/* Score insert form — shown when inserting */}
        {inserting && (
          <ScoreInsertForm
            onCancel={() => setInserting(false)}
            onSubmit={handleScoreSubmit}
          />
        )}

        {/* Scrollable content — hidden when inserting */}
        {!inserting && (
          <div className="flex-1 overflow-y-auto px-5 py-3 scrollbar-hide" style={{ paddingBottom: 24 }}>

            {/* Tab: I miei score */}
            {activeTab === 'miei' && (
              <div>
                {myScores.map((s) => <MyScoreCard key={s.id} score={s} />)}
              </div>
            )}

            {/* Tab: Da approvare */}
            {activeTab === 'approvare' && (
              <div>
                {pending.length === 0 ? (
                  <div className="flex flex-col items-center py-10 text-center">
                    <svg fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" width="40" height="40" style={{ color: 'var(--muted)', marginBottom: 12 }}>
                      <path d="M9 12l2 2 4-4M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2z" />
                    </svg>
                    <p className="text-[14px]" style={{ color: 'var(--muted)' }}>Nessuno score da approvare</p>
                  </div>
                ) : (
                  pending.map((s) => (
                    <PendingCard key={s.id} score={s} onApprove={approve} onReject={reject} />
                  ))
                )}
              </div>
            )}

            {/* Tab: Recenti */}
            {activeTab === 'recenti' && (
              <div>
                {RECENT_SCORES.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center gap-3 py-3"
                    style={{ borderBottom: '1px solid var(--border)' }}
                  >
                    <Avatar initials={r.initials} color={r.color} size={36} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-medium" style={{ color: 'var(--text)' }}>{r.player}</div>
                      <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                        {r.course} · {r.date}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[15px] font-bold" style={{ color: 'var(--green-dark)', fontFamily: "'Playfair Display', serif" }}>
                        {r.pts} pts
                      </div>
                      <span className="text-[10px] font-semibold rounded-full px-[7px] py-[2px]" style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}>
                        {r.format}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <Toast message={toastMsg} visible={toastVisible} />
    </>
  )
}

// ─── Couples tab ──────────────────────────────────────────────────────────────

function CoppieTab() {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
      {COUPLES.map((c, i) => (
        <div
          key={c.id}
          className="flex items-center gap-3 px-4 py-3"
          style={{ borderBottom: i < COUPLES.length - 1 ? '1px solid var(--border)' : 'none' }}
        >
          <div className="w-7 flex items-center justify-center flex-shrink-0">
            <RankBadge rank={i + 1} />
          </div>
          {/* Double avatars */}
          <div className="relative flex-shrink-0" style={{ width: 46, height: 36 }}>
            <div className="absolute left-0 top-0 rounded-full flex items-center justify-center text-[11px] font-semibold text-white border-2 border-white" style={{ width: 30, height: 30, background: c.colors[0], zIndex: 2 }}>{c.initials[0]}</div>
            <div className="absolute left-4 top-1 rounded-full flex items-center justify-center text-[11px] font-semibold text-white border-2 border-white" style={{ width: 30, height: 30, background: c.colors[1] }}>{c.initials[1]}</div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[14px] font-medium" style={{ color: 'var(--text)' }}>{c.names}</div>
            <div className="text-[11px]" style={{ color: 'var(--muted)' }}>{c.wins} vittorie</div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="text-[14px] font-bold" style={{ color: 'var(--green-dark)' }}>{c.points} pts</div>
            <Trend dir={c.trend} />
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Victories tab ────────────────────────────────────────────────────────────

function VittorieTab() {
  const byWins = [...PLAYERS].sort((a, b) => b.wins - a.wins)
  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
      {byWins.map((p, i) => (
        <div
          key={p.id}
          className="flex items-center gap-3 px-4 py-3"
          style={{
            background: p.isCurrentUser ? 'var(--green-light)' : undefined,
            borderBottom: i < byWins.length - 1 ? '1px solid var(--border)' : 'none',
          }}
        >
          <div className="w-7 flex items-center justify-center flex-shrink-0">
            <RankBadge rank={i + 1} />
          </div>
          <Avatar initials={p.initials} color={p.color} size={36} />
          <div className="flex-1 min-w-0">
            <div className="text-[14px] font-medium" style={{ color: 'var(--text)' }}>
              {p.name}{p.isCurrentUser && <span className="text-[11px] ml-1" style={{ color: 'var(--green)' }}>(Tu)</span>}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--muted)' }}>Win rate {p.winRate}%</div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="text-[22px] font-bold" style={{ fontFamily: "'Playfair Display', serif", color: 'var(--green-dark)' }}>{p.wins}</div>
            <div className="text-[10px]" style={{ color: 'var(--muted)' }}>vittorie</div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── PRO banner ───────────────────────────────────────────────────────────────

function ProBanner({ onScopriPro }: { onScopriPro: () => void }) {
  return (
    <div
      className="rounded-2xl p-5 mt-5 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, var(--green-dark), var(--green-mid))' }}
    >
      {/* Decorative circle */}
      <div className="absolute top-[-20px] right-[-20px] rounded-full opacity-10" style={{ width: 100, height: 100, background: 'linear-gradient(135deg,#FFD700,#FFA500)' }} />
      <div
        className="inline-flex items-center gap-1 rounded-md px-[8px] py-[3px] text-[11px] font-bold mb-2"
        style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)', color: '#7C4A00' }}
      >
        ⭐ PRO
      </div>
      <h3 className="text-[15px] font-semibold text-white mb-1">
        Sblocca statistiche avanzate
      </h3>
      <p className="text-[12px] text-white opacity-70 mb-4">
        Analisi tendenze · Confronto giocatori · Booking prioritario
      </p>
      <div className="flex items-center justify-between">
        <span className="text-white text-[13px] font-semibold opacity-90">€9,99/mese</span>
        <button
          onClick={onScopriPro}
          className="px-5 py-[9px] rounded-xl text-[13px] font-semibold"
          style={{ background: 'rgba(255,255,255,0.15)', border: '1.5px solid rgba(255,255,255,0.5)', color: 'white', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
        >
          Scopri PRO →
        </button>
      </div>
    </div>
  )
}

// ─── My progress card ─────────────────────────────────────────────────────────

function MyProgress() {
  const stats = [
    { label: 'Posizione', value: '#5' },
    { label: 'Vittorie', value: '12' },
    { label: 'Win Rate', value: '37.5%' },
    { label: 'Δ HCP', value: '-0.3' },
  ]

  return (
    <div className="rounded-2xl p-5 mt-5" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
      <p className="text-[12px] font-semibold uppercase tracking-[0.5px] mb-4" style={{ color: 'var(--muted)' }}>
        Il tuo andamento · Aprile 2026
      </p>
      <div className="grid grid-cols-2 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl p-3" style={{ background: 'var(--bg)' }}>
            <div className="text-[11px] font-medium mb-1" style={{ color: 'var(--muted)' }}>{s.label}</div>
            <div className="text-[22px] font-bold" style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const SORT_FILTERS: { id: SortKey; label: string }[] = [
  { id: 'points', label: 'Punti' },
  { id: 'hcp', label: 'HCP' },
  { id: 'winRate', label: 'Win rate' },
  { id: 'birdiePercent', label: 'Birdie %' },
]

export default function ClassificaPage() {
  const [lbTab, setLbTab] = useState<LbTab>('individuale')
  const [sortKey, setSortKey] = useState<SortKey>('points')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [showProModal, setShowProModal] = useState(false)

  const sorted = sortedPlayers(PLAYERS, sortKey)

  return (
    <>
      <div style={{ background: 'var(--bg3)', minHeight: '100vh', paddingBottom: 100 }}>

        {/* ── Header ── */}
        <div
          className="px-5 pt-4 pb-0 sticky top-0 z-10"
          style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex items-center justify-between mb-1">
            <div>
              <h1
                className="text-[24px] font-bold tracking-tight"
                style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}
              >
                Classifica
              </h1>
              <p className="text-[13px] mt-[2px] mb-3" style={{ color: 'var(--muted)' }}>
                Community Milano · Aprile 2026
              </p>
            </div>
            <span
              className="text-[11px] font-semibold rounded-full px-3 py-1 self-start mt-1"
              style={{ background: 'var(--gold-light)', color: 'var(--gold)' }}
            >
              Mensile
            </span>
          </div>

          {/* LB tabs */}
          <div className="flex gap-0">
            {(['individuale', 'coppie', 'vittorie'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setLbTab(t)}
                className="pb-3 mr-5 text-[13px] font-medium capitalize"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: lbTab === t ? 'var(--green-dark)' : 'var(--muted)',
                  fontWeight: lbTab === t ? 600 : 500,
                  fontFamily: "'DM Sans', sans-serif",
                  borderBottom: lbTab === t ? '2px solid var(--green-dark)' : '2px solid transparent',
                  marginBottom: -1,
                }}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="px-5 py-4">

          {/* Sort pills — only for individuale */}
          {lbTab === 'individuale' && (
            <div className="flex gap-2 mb-4 overflow-x-auto scrollbar-hide pb-1">
              {SORT_FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSortKey(f.id)}
                  className="rounded-full text-[12px] font-medium whitespace-nowrap transition-all"
                  style={{
                    padding: '7px 14px',
                    background: sortKey === f.id ? 'var(--green-dark)' : 'var(--bg)',
                    color: sortKey === f.id ? 'white' : 'var(--text)',
                    border: sortKey === f.id ? '1px solid var(--green-dark)' : '1px solid var(--border)',
                    cursor: 'pointer',
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {/* Rankings */}
          <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)', background: 'var(--bg)' }}>
            {lbTab === 'individuale' && sorted.map((p, i) => (
              <LbRow key={p.id} player={p} rank={i + 1} metric={sortKey} />
            ))}
            {lbTab === 'coppie' && <CoppieTab />}
            {lbTab === 'vittorie' && <VittorieTab />}
          </div>

          {/* My progress */}
          {lbTab === 'individuale' && <MyProgress />}

          {/* PRO banner */}
          <ProBanner onScopriPro={() => setShowProModal(true)} />
        </div>
      </div>

      {/* PRO Modal */}
      {showProModal && <ProModal onClose={() => setShowProModal(false)} />}

      {/* ── FAB "Il mio Score" ── */}
      <button
        onClick={() => setSheetOpen(true)}
        className="fixed z-[50] flex items-center gap-2 text-[14px] font-semibold text-white"
        style={{
          bottom: 90,
          right: 16,
          background: 'var(--green-dark)',
          borderRadius: 28,
          padding: '12px 20px',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
        Il mio Score
      </button>

      {/* ── Score bottom sheet ── */}
      <ScoreSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  )
}
