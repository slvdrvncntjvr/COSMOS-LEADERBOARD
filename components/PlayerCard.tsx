"use client"

import { motion } from "framer-motion"
import { RankedPlayer } from "@/lib/types"
import { GAMES }        from "@/lib/constants"
import { Zap }          from "lucide-react"
import clsx             from "clsx"

interface Props {
  player:       RankedPlayer
  index:        number
  highlightKey?: keyof RankedPlayer["scores"]
}

export default function PlayerCard({ player, index, highlightKey }: Props) {
  const isTop3 = player.rank <= 3

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 30 }}
      transition={{ delay: index * 0.04, type: "spring", stiffness: 260, damping: 22 }}
      className={clsx(
        "glass glass-hover rounded-2xl px-5 py-4 flex items-center gap-4 transition-colors duration-300 group",
        isTop3 && "border-white/12"
      )}
      style={isTop3 ? { borderLeft: `3px solid ${player.rank === 1 ? "#FBBC04" : player.rank === 2 ? "#C0C0C0" : "#CD7F32"}` } : {}}
    >
      {/* Rank */}
      <div className={clsx(
        "w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shrink-0",
        player.rank === 1 ? "rank-1" :
        player.rank === 2 ? "rank-2" :
        player.rank === 3 ? "rank-3" :
        "bg-white/5 text-white/50"
      )}>
        {player.rank}
      </div>

      {/* Avatar */}
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border border-white/10"
        style={{
          background: `hsl(${(player.name.charCodeAt(0) * 15) % 360}deg, 60%, 40%)`,
        }}
      >
        {player.name.charAt(0).toUpperCase()}
      </div>

      {/* Name */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-white truncate">{player.name}</p>
        <div className="flex gap-2 mt-1 flex-wrap">
          {GAMES.map((game) => (
            <span
              key={game.key}
              className={clsx(
                "text-xs px-2 py-0.5 rounded-full font-medium transition-all duration-300",
                highlightKey === game.key
                  ? "text-white"
                  : "text-white/50 bg-white/5"
              )}
              style={highlightKey === game.key ? { background: game.color + "33", color: game.color } : {}}
            >
              {game.icon} {player.scores[game.key]}
            </span>
          ))}
        </div>
      </div>

      {/* Total score */}
      <div className="flex flex-col items-end shrink-0">
        <motion.span
          key={player.total}
          initial={{ scale: 1.4, color: "#FBBC04" }}
          animate={{ scale: 1, color: "#ffffff" }}
          transition={{ duration: 0.6 }}
          className="text-2xl font-black"
        >
          {player.total}
        </motion.span>
        <span className="text-xs text-white/40">pts</span>
      </div>

      {/* Streak indicator */}
      {isTop3 && (
        <Zap
          size={14}
          className={clsx(
            "shrink-0 opacity-0 group-hover:opacity-100 transition-opacity",
            player.rank === 1 ? "text-yellow-400" : "text-white/40"
          )}
        />
      )}
    </motion.div>
  )
}
