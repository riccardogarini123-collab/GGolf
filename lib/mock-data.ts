export type MatchFormat =
  | 'stableford'
  | 'medal_play'
  | 'matchplay'
  | 'skins'
  | 'scramble'
  | 'best_ball'

export type DateFilter = 'oggi' | 'questa-settimana' | 'prossima-settimana'

export type Player = {
  initials: string
  color: string
  name: string
  hcp?: number
  rating?: number
  matches?: number
}

export type Match = {
  id: string
  course: string
  dateLabel: string
  time: string
  format: MatchFormat
  holes: 9 | 18
  hcpRange: string
  totalSlots: number
  players: Player[]
  cost: number | null
  priceNote: string | null
  isLive: boolean
  liveStatus?: string
  isCompetitive: boolean
  dateFilter: DateFilter
  extraTag?: { label: string; color: 'green' | 'gold' | 'blue' | 'purple' | 'gray' }
}

export const FORMAT_LABELS: Record<MatchFormat, string> = {
  stableford: 'Stableford',
  medal_play: 'Medal Play',
  matchplay: 'Matchplay',
  skins: 'Skins',
  scramble: 'Scramble',
  best_ball: 'Best Ball',
}

export const FORMAT_COLORS: Record<
  MatchFormat,
  { bg: string; text: string }
> = {
  stableford: { bg: 'var(--blue-light)', text: 'var(--blue)' },
  medal_play: { bg: 'var(--gold-light)', text: 'var(--gold)' },
  matchplay: { bg: 'var(--purple-light)', text: 'var(--purple)' },
  skins: { bg: 'var(--bg2)', text: 'var(--muted)' },
  scramble: { bg: 'var(--bg2)', text: 'var(--muted)' },
  best_ball: { bg: 'var(--bg2)', text: 'var(--muted)' },
}

export const MOCK_MATCHES: Match[] = [
  {
    id: '1',
    course: 'Le Rovedine Golf Club',
    dateLabel: 'Oggi',
    time: '14:30',
    format: 'stableford',
    holes: 18,
    hcpRange: 'Tutti gli HCP',
    totalSlots: 4,
    players: [
      { initials: 'GT', color: '#1A8C68', name: 'Gianni Tomasi', hcp: 4.2, rating: 4.9, matches: 34 },
      { initials: 'SR', color: '#7C3AED', name: 'Sofia Rossi', hcp: 6.1, rating: 4.8, matches: 21 },
      { initials: 'PB', color: '#3B6D11', name: 'Paolo Bianchi', hcp: 9.8, rating: 4.7, matches: 18 },
      { initials: 'EA', color: '#BA7517', name: 'Elena Azevedo', hcp: 7.3, rating: 4.6, matches: 12 },
    ],
    cost: null,
    priceNote: null,
    isLive: true,
    liveStatus: 'In corso · Buca 12 di 18',
    isCompetitive: true,
    dateFilter: 'oggi',
  },
  {
    id: '2',
    course: 'Golf Club Milano · Brughiera',
    dateLabel: 'Sab 5 apr',
    time: '09:00',
    format: 'stableford',
    holes: 18,
    hcpRange: 'HCP 0–20',
    totalSlots: 4,
    players: [
      { initials: 'LC', color: '#2563EB', name: 'Luca Colombo', hcp: 12.3, rating: 4.6, matches: 28 },
      { initials: 'MA', color: '#7C3AED', name: 'Marco Alberti', hcp: 8.7, rating: 4.9, matches: 41 },
    ],
    cost: 35,
    priceNote: 'Green fee incluso',
    isLive: false,
    isCompetitive: false,
    dateFilter: 'questa-settimana',
  },
  {
    id: '3',
    course: 'Barlassina Country Club',
    dateLabel: 'Dom 6 apr',
    time: '11:30',
    format: 'medal_play',
    holes: 9,
    hcpRange: 'HCP 5–15',
    totalSlots: 3,
    players: [{ initials: 'FR', color: '#3B6D11', name: 'Federica Romani', hcp: 11.2, rating: 4.5, matches: 16 }],
    cost: 25,
    priceNote: 'Solo green fee',
    isLive: false,
    isCompetitive: false,
    dateFilter: 'questa-settimana',
  },
  {
    id: '4',
    course: 'Monza Golf Club',
    dateLabel: 'Mar 8 apr',
    time: '08:00',
    format: 'matchplay',
    holes: 18,
    hcpRange: 'HCP 0–12',
    totalSlots: 4,
    players: [{ initials: 'VC', color: '#993556', name: 'Vittorio Castelli', hcp: 3.4, rating: 4.8, matches: 57 }],
    cost: 42,
    priceNote: 'Green fee + cart',
    isLive: false,
    isCompetitive: true,
    dateFilter: 'prossima-settimana',
    extraTag: { label: 'Competitivo', color: 'purple' },
  },
  {
    id: '5',
    course: 'Golf dei Laghi · Molinetto',
    dateLabel: 'Gio 10 apr',
    time: '15:00',
    format: 'scramble',
    holes: 9,
    hcpRange: 'Tutti gli HCP',
    totalSlots: 4,
    players: [
      { initials: 'AB', color: '#E24B4A', name: 'Alessia Bianchi', hcp: 15.6, rating: 4.3, matches: 9 },
      { initials: 'RM', color: '#0EA5E9', name: 'Roberto Marini', hcp: 18.1, rating: 4.1, matches: 7 },
    ],
    cost: 20,
    priceNote: null,
    isLive: false,
    isCompetitive: false,
    dateFilter: 'prossima-settimana',
    extraTag: { label: 'Coppie', color: 'gold' },
  },
  {
    id: '6',
    course: 'Carimate Golf Club',
    dateLabel: 'Ven 11 apr',
    time: '10:00',
    format: 'stableford',
    holes: 18,
    hcpRange: 'Tutti gli HCP',
    totalSlots: 4,
    players: [],
    cost: 30,
    priceNote: 'Green fee incluso',
    isLive: false,
    isCompetitive: false,
    dateFilter: 'prossima-settimana',
  },
]
