"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Plus, Check, ChevronUp, ChevronDown } from "lucide-react"
import { useLeaderboardStore } from "@/lib/store"
import { GAMES }               from "@/lib/constants"
import { Player, GameScore }   from "@/lib/types"
import clsx from "clsx"

interface Props {
  onClose:       () => void
  editingPlayer?: Player | null
}

const DEFAULT_SCORES: GameScore = { gcpMatch: 0, notARobot: 0, passwordGame: 0 }

export default function ScoreForm({ onClose, editingPlayer }: Props) {
  const { addPlayer, editPlayer } = useLeaderboardStore()

  const [name,     setName]     = useState(editingPlayer?.name ?? "")
  const [scores,   setScores]   = useState<GameScore>(editingPlayer?.scores ?? DEFAULT_SCORES)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState("")
  const [success,  setSuccess]  = useState(false)

  const total = scores.gcpMatch + scores.notARobot + scores.passwordGame

  const adjust = (key: keyof GameScore, delta: number) => {
    setScores((prev) => ({
      ...prev,
      [key]: Math.max(0, prev[key] + delta),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setError("Player name is required."); return }
    setError("")
    setLoading(true)
    try {
      if (editingPlayer) {
        await editPlayer(editingPlayer.id, name, scores)
      } else {
        await addPlayer(name, scores)
      }
      setSuccess(true)
      setTimeout(onClose, 800)
    } catch (err: any) {
      setError(err.message ?? "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="glass rounded-3xl p-6 w-full max-w-md relative"
        style={{ border: "1px solid rgba(255,255,255,0.12)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-bold text-xl" style={{ fontFamily: "'Google Sans', sans-serif" }}>
            {editingPlayer ? "Edit Player" : "Add Player"}
          </h2>
          <button onClick={onClose} className="p-2 rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name input */}
          <div>
            <label className="block text-white/60 text-sm mb-2 font-medium">Participant Name</label>
            <input
              type="text"
              placeholder="e.g. Vincent Salvador"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:border-gdg-blue/60 focus:bg-white/8 transition-all"
            />
          </div>

          {/* Score inputs */}
          <div>
            <label className="block text-white/60 text-sm mb-3 font-medium">Scores per Game</label>
            <div className="space-y-3">
              {GAMES.map((game) => (
                <div
                  key={game.key}
                  className="flex items-center justify-between bg-white/5 rounded-2xl px-4 py-3 border border-white/8"
                  style={{ borderLeft: `3px solid ${game.color}` }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{game.icon}</span>
                    <div>
                      <p className="text-white text-sm font-medium">{game.label}</p>
                      <p className="text-white/30 text-xs">{game.tag} · +5 complete, +1 inc.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjust(game.key, -1)}
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-white/60 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronDown size={14} />
                    </button>
                    <motion.span
                      key={scores[game.key]}
                      initial={{ scale: 1.3, color: game.color }}
                      animate={{ scale: 1, color: "#ffffff" }}
                      className="w-10 text-center text-white font-bold text-lg"
                    >
                      {scores[game.key]}
                    </motion.span>
                    <button
                      type="button"
                      onClick={() => adjust(game.key, 1)}
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-white/60 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronUp size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total display */}
          <div className="flex justify-between items-center glass rounded-xl px-4 py-3">
            <span className="text-white/60 text-sm">Total Score</span>
            <motion.span
              key={total}
              initial={{ scale: 1.2, color: "#FBBC04" }}
              animate={{ scale: 1, color: "#ffffff" }}
              className="text-2xl font-black text-white"
            >
              {total} pts
            </motion.span>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="text-red-400 text-sm px-1"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || success}
            className={clsx(
              "w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all",
              success
                ? "bg-green-500/30 text-green-400 border border-green-500/40"
                : "text-white hover:opacity-90 active:scale-99"
            )}
            style={!success ? { background: "linear-gradient(135deg, #4285F4, #34A853)" } : {}}
          >
            {success ? (
              <><Check size={16} /> Saved!</>
            ) : loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              <><Plus size={16} /> {editingPlayer ? "Save Changes" : "Add to Leaderboard"}</>
            )}
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}
