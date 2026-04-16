import { create } from 'zustand'
import { MOCK_MATCHES, type Match } from './mock-data'

type MatchStore = {
  matches: Match[]
  addMatch: (match: Match) => void
}

export const useMatchStore = create<MatchStore>((set) => ({
  matches: MOCK_MATCHES,
  addMatch: (match) =>
    set((state) => ({ matches: [match, ...state.matches] })),
}))
