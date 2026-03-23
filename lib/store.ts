"use client"

import { create } from "zustand"
import { Player, GameScore, GameKey } from "./types"
import { calcTotal } from "./firebase"

// ─────────────────────────────────────────────
// LocalStorage key (fallback when Firebase not configured)
// ─────────────────────────────────────────────
const LS_KEY = "gdg_leaderboard_players"

function lsLoad(): Player[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) ?? "[]")
  } catch {
    return []
  }
}

function lsSave(players: Player[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(LS_KEY, JSON.stringify(players))
  // Broadcast to other tabs
  window.dispatchEvent(new StorageEvent("storage", { key: LS_KEY }))
}

// ─────────────────────────────────────────────
// Store
// ─────────────────────────────────────────────
interface LeaderboardStore {
  players:    Player[]
  isAdmin:    boolean

  // Data
  setPlayers: (players: Player[]) => void
  addPlayer:  (name: string, scores: GameScore) => Promise<Player>
  editPlayer: (id: string, name: string, scores: GameScore) => Promise<void>
  deletePlayer:(id: string) => Promise<void>
  resetAll:   () => Promise<void>

  // Admin auth
  login:      (password: string) => Promise<{ ok: boolean; error?: string }>
  logout:     () => Promise<void>
  checkAdminSession: () => Promise<boolean>
}

export const useLeaderboardStore = create<LeaderboardStore>((set, get) => ({
  players: [],
  isAdmin: false,

  setPlayers: (players) => set({ players }),

  addPlayer: async (name, scores) => {
    const total:  number = calcTotal(scores)
    const player: Player = {
      id:        crypto.randomUUID(),
      name:      name.trim(),
      scores,
      total,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    const { isFirebaseConfigured, upsertPlayer } = await import("./firebase")
    if (isFirebaseConfigured()) {
      await upsertPlayer(player)
      // Firestore listener will update players
    } else {
      const updated = [...get().players, player].sort((a, b) => b.total - a.total)
      set({ players: updated })
      lsSave(updated)
    }
    return player
  },

  editPlayer: async (id, name, scores) => {
    const existing = get().players.find((p) => p.id === id)
    if (!existing) return
    const updated: Player = {
      ...existing,
      name:      name.trim(),
      scores,
      total:     calcTotal(scores),
      updatedAt: Date.now(),
    }

    const { isFirebaseConfigured, upsertPlayer } = await import("./firebase")
    if (isFirebaseConfigured()) {
      await upsertPlayer(updated)
    } else {
      const next = get().players.map((p) => (p.id === id ? updated : p))
                                .sort((a, b) => b.total - a.total)
      set({ players: next })
      lsSave(next)
    }
  },

  deletePlayer: async (id) => {
    const { isFirebaseConfigured, removePlayer } = await import("./firebase")
    if (isFirebaseConfigured()) {
      await removePlayer(id)
    } else {
      const next = get().players.filter((p) => p.id !== id)
      set({ players: next })
      lsSave(next)
    }
  },

  resetAll: async () => {
    const { isFirebaseConfigured, resetAllPlayers } = await import("./firebase")
    if (isFirebaseConfigured()) {
      await resetAllPlayers()
    } else {
      set({ players: [] })
      lsSave([])
    }
  },

  login: async (password) => {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      set({ isAdmin: false })
      return { ok: false, error: data?.error ?? "Login failed" }
    }

    set({ isAdmin: true })
    return { ok: true }
  },
  logout: async () => {
    await fetch("/api/admin/logout", { method: "POST" })
    set({ isAdmin: false })
  },
  checkAdminSession: async () => {
    const res = await fetch("/api/admin/session", { cache: "no-store" })
    const data = res.ok ? await res.json() : { authenticated: false }
    const authenticated = Boolean(data?.authenticated)
    set({ isAdmin: authenticated })
    return authenticated
  },
}))

// ─────────────────────────────────────────────
// Sorted selectors
// ─────────────────────────────────────────────
export function sortByGame(players: Player[], key: GameKey) {
  return [...players].sort((a, b) => b.scores[key] - a.scores[key])
}

export function initLocalStorageListener(setPlayers: (p: Player[]) => void) {
  const handler = (e: StorageEvent) => {
    if (e.key === LS_KEY) setPlayers(lsLoad())
  }
  window.addEventListener("storage", handler)
  return () => window.removeEventListener("storage", handler)
}

export { lsLoad }
