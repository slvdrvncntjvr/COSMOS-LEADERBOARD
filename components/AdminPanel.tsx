"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Pencil, Trash2, RotateCcw, LogOut, Trophy, Shield } from "lucide-react"
import Link from "next/link"
import { useLeaderboardStore } from "@/lib/store"
import { GAMES }               from "@/lib/constants"
import { Player }              from "@/lib/types"
import ScoreForm               from "./ScoreForm"

export default function AdminPanel() {
  const { players, deletePlayer, resetAll, logout } = useLeaderboardStore()
  const [showForm,    setShowForm]    = useState(false)
  const [editing,     setEditing]     = useState<Player | null>(null)
  const [showReset,   setShowReset]   = useState(false)
  const [resetting,   setResetting]   = useState(false)
  const [deletingId,  setDeletingId]  = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try { await deletePlayer(id) }
    finally { setDeletingId(null) }
  }

  const handleReset = async () => {
    setResetting(true)
    try { await resetAll() }
    finally { setResetting(false); setShowReset(false) }
  }

  const handleLogout = async () => {
    await logout()
  }

  const sorted = [...players].sort((a, b) => b.total - a.total)

  return (
    <div className="min-h-screen gdg-bg">
      {/* Header */}
      <header className="border-b border-white/8 glass sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #4285F4, #34A853)" }}>
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <div className="text-xs text-white/40 font-medium tracking-wider">Guess &amp; Match</div>
              <div className="text-white font-bold" style={{ fontFamily: "'Google Sans', sans-serif" }}>Admin Panel</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex items-center gap-2 glass px-3 py-2 rounded-lg text-white/60 hover:text-white text-sm border border-transparent hover:border-white/20 transition-all"
            >
              <Trophy size={14} />
              <span className="hidden sm:inline">Leaderboard</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-red-400/70 hover:text-red-400 text-sm transition-colors"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Title + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-white" style={{ fontFamily: "'Google Sans', sans-serif" }}>
              Score Management
            </h1>
            <p className="text-white/40 text-sm mt-1">{players.length} player{players.length !== 1 ? "s" : ""} · March 24, 2026</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowReset(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all"
            >
              <RotateCcw size={14} />
              Reset All
            </button>
            <button
              onClick={() => { setEditing(null); setShowForm(true) }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #4285F4, #34A853)" }}
            >
              <Plus size={16} />
              Add Player
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Players",    value: players.length },
            { label: "Avg Score",  value: players.length ? Math.round(players.reduce((s, p) => s + p.total, 0) / players.length) : 0 },
            { label: "High Score", value: players.length ? Math.max(...players.map((p) => p.total)) : 0 },
            { label: "Games",      value: 3 },
          ].map((s) => (
            <div key={s.label} className="glass rounded-2xl px-4 py-3 text-center">
              <div className="text-xl font-black text-white">{s.value}</div>
              <div className="text-white/40 text-xs uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Per-game summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {GAMES.map((game) => {
            const top = sorted[0]
            const topScore = top ? top.scores[game.key] : 0
            const avg = players.length ? Math.round(players.reduce((s, p) => s + p.scores[game.key], 0) / players.length) : 0
            return (
              <div key={game.key} className="glass rounded-2xl px-4 py-4" style={{ borderTop: `2px solid ${game.color}55` }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">{game.icon}</span>
                  <div>
                    <p className="text-white text-xs font-semibold leading-tight">{game.label}</p>
                    <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: game.color + "22", color: game.color }}>{game.tag}</span>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div>
                    <div className="text-white font-bold text-lg">{topScore}</div>
                    <div className="text-white/30 text-xs">Top</div>
                  </div>
                  <div>
                    <div className="text-white font-bold text-lg">{avg}</div>
                    <div className="text-white/30 text-xs">Avg</div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Players table */}
        {players.length === 0 ? (
          <div className="glass rounded-3xl flex flex-col items-center justify-center py-20 gap-4">
            <div className="text-5xl">👥</div>
            <p className="text-white/50 font-semibold">No players yet</p>
            <p className="text-white/30 text-sm">Click <strong>Add Player</strong> to get started</p>
          </div>
        ) : (
          <div className="glass rounded-3xl overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-[2rem_1fr_repeat(3,5rem)_5rem_4rem] gap-3 px-5 py-3 border-b border-white/8 text-white/40 text-xs font-semibold uppercase tracking-wider">
              <span>#</span>
              <span>Player</span>
              {GAMES.map((g) => (
                <span key={g.key} className="text-center hidden sm:block" style={{ color: g.color }}>
                  {g.icon}
                </span>
              ))}
              <span className="text-center">Total</span>
              <span className="text-center">Actions</span>
            </div>

            <AnimatePresence>
              {sorted.map((player, i) => (
                <motion.div
                  key={player.id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10, height: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="grid grid-cols-[2rem_1fr_repeat(3,5rem)_5rem_4rem] gap-3 px-5 py-3.5 border-b border-white/5 hover:bg-white/3 transition-colors items-center"
                >
                  <span className={`font-bold text-sm ${i === 0 ? "text-yellow-400" : i === 1 ? "text-slate-300" : i === 2 ? "text-amber-500" : "text-white/30"}`}>
                    {i + 1}
                  </span>

                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{ background: `hsl(${(player.name.charCodeAt(0) * 15) % 360}deg, 55%, 40%)` }}
                    >
                      {player.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-white font-medium text-sm truncate">{player.name}</span>
                  </div>

                  {GAMES.map((g) => (
                    <span key={g.key} className="text-center font-bold hidden sm:block" style={{ color: g.color }}>
                      {player.scores[g.key]}
                    </span>
                  ))}

                  <span className="text-center font-black text-white">{player.total}</span>

                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => { setEditing(player); setShowForm(true) }}
                      className="p-1.5 rounded-lg text-white/40 hover:text-gdg-blue hover:bg-gdg-blue/10 transition-colors"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      disabled={deletingId === player.id}
                      onClick={() => handleDelete(player.id)}
                      className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    >
                      {deletingId === player.id
                        ? <div className="w-3 h-3 rounded-full border border-red-400/50 border-t-red-400 animate-spin" />
                        : <Trash2 size={13} />}
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Score form modal */}
      <AnimatePresence>
        {showForm && (
          <ScoreForm
            onClose={() => { setShowForm(false); setEditing(null) }}
            editingPlayer={editing}
          />
        )}
      </AnimatePresence>

      {/* Reset confirm modal */}
      <AnimatePresence>
        {showReset && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="glass rounded-3xl p-8 max-w-sm w-full text-center space-y-5"
              style={{ border: "1px solid rgba(234,67,53,0.3)" }}
            >
              <div className="text-5xl">⚠️</div>
              <div>
                <h3 className="text-white font-bold text-xl mb-2">Reset All Scores?</h3>
                <p className="text-white/50 text-sm">This will permanently delete all {players.length} players. This cannot be undone.</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowReset(false)} className="flex-1 py-3 rounded-xl glass text-white/60 hover:text-white text-sm font-medium transition-colors">
                  Cancel
                </button>
                <button
                  onClick={handleReset}
                  disabled={resetting}
                  className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
                >
                  {resetting
                    ? <div className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                    : <><RotateCcw size={14} /> Reset</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
