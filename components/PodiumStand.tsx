"use client"

import { motion, AnimatePresence } from "framer-motion"
import { RankedPlayer } from "@/lib/types"
import { GAMES } from "@/lib/constants"
import { Crown, Trophy, Medal } from "lucide-react"

const PODIUM_CONFIG = [
  { rank: 2, height: "h-28", color: "from-slate-400 to-slate-600",  label: "2nd", icon: <Trophy size={20} className="text-slate-300" />,  delay: 0.1, glow: "rgba(192,192,192,0.3)" },
  { rank: 1, height: "h-40", color: "from-yellow-400 to-amber-600", label: "1st", icon: <Crown  size={20} className="text-yellow-300" />,  delay: 0,   glow: "rgba(251,188,4,0.4)"   },
  { rank: 3, height: "h-20", color: "from-amber-600 to-amber-800",  label: "3rd", icon: <Medal  size={20} className="text-amber-400" />,  delay: 0.2, glow: "rgba(205,127,50,0.3)"  },
]

interface Props { players: RankedPlayer[] }

export default function PodiumStand({ players }: Props) {
  if (players.length === 0) return null

  const getPlayer = (rank: number) => players.find((p) => p.rank === rank)

  return (
    <div className="flex items-end justify-center gap-3 pt-8 pb-0 select-none" style={{ minHeight: 220 }}>
      {PODIUM_CONFIG.map(({ rank, height, color, label, icon, delay, glow }) => {
        const player = getPlayer(rank)
        return (
          <div key={rank} className="flex flex-col items-center gap-2" style={{ width: 160 }}>
            {/* Player info above podium */}
            <AnimatePresence mode="wait">
              {player ? (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, y: 20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay, type: "spring", stiffness: 300, damping: 24 }}
                  className="flex flex-col items-center gap-1"
                >
                  {/* Avatar circle */}
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold border-2 border-white/20 mb-1"
                    style={{
                      background: `linear-gradient(135deg, ${rank === 1 ? "#4285F4" : rank === 2 ? "#EA4335" : "#34A853"}, ${rank === 1 ? "#34A853" : rank === 2 ? "#FBBC04" : "#4285F4"})`,
                      boxShadow: `0 0 20px ${glow}`,
                    }}
                  >
                    {player.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-white font-semibold text-sm text-center leading-tight max-w-[140px] truncate">
                    {player.name}
                  </span>
                  <span className="text-white font-bold text-lg">{player.total} pts</span>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  className="flex flex-col items-center gap-1 opacity-30"
                >
                  <div className="w-14 h-14 rounded-full border-2 border-dashed border-white/20" />
                  <span className="text-white/40 text-sm">—</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Podium stand */}
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: delay + 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "bottom", boxShadow: `0 0 30px ${glow}` }}
              className={`w-full ${height} bg-gradient-to-t ${color} rounded-t-xl flex flex-col items-center justify-center gap-1 border-t border-white/20`}
            >
              {icon}
              <span className="text-white/80 text-xs font-semibold">{label}</span>
            </motion.div>
          </div>
        )
      })}
    </div>
  )
}
