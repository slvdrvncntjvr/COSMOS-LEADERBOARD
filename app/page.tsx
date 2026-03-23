"use client"

import { useEffect, useState, useRef } from "react"
import { AnimatePresence, motion }     from "framer-motion"
import Link                            from "next/link"
import { Settings, Radio, Users }      from "lucide-react"

import { useLeaderboardStore, sortByGame, lsLoad, initLocalStorageListener } from "@/lib/store"
import { isFirebaseConfigured, subscribeToPlayers }                           from "@/lib/firebase"
import { GAMES }                                                               from "@/lib/constants"
import { Player, RankedPlayer, GameKey }                                       from "@/lib/types"

import PodiumStand     from "@/components/PodiumStand"
import PlayerCard      from "@/components/PlayerCard"
import GameTabs        from "@/components/GameTabs"
import ConfettiEffect  from "@/components/ConfettiEffect"

type Tab = "overall" | GameKey

function rank(players: Player[]): RankedPlayer[] {
  return [...players]
    .sort((a, b) => b.total - a.total)
    .map((p, i) => ({ ...p, rank: i + 1 }))
}

function rankByGame(players: Player[], key: GameKey): RankedPlayer[] {
  return sortByGame(players, key).map((p, i) => ({ ...p, rank: i + 1 }))
}

export default function LeaderboardPage() {
  const { players, setPlayers } = useLeaderboardStore()
  const [activeTab, setActiveTab]       = useState<Tab>("overall")
  const [confetti, setConfetti]         = useState(false)
  const [isLive, setIsLive]             = useState(false)
  const [lastTopId, setLastTopId]       = useState<string | null>(null)
  const [now, setNow]                   = useState(new Date())

  // ── Real-time clock ──────────────────────
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // ── Data hydration ───────────────────────
  useEffect(() => {
    if (isFirebaseConfigured()) {
      setIsLive(true)
      const unsub = subscribeToPlayers((p) => setPlayers(p))
      return unsub
    } else {
      // localStorage + BroadcastChannel fallback
      setPlayers(lsLoad())
      return initLocalStorageListener(setPlayers)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Confetti on new #1 ───────────────────
  useEffect(() => {
    if (players.length === 0) return
    const top = [...players].sort((a, b) => b.total - a.total)[0]
    if (top && top.id !== lastTopId) {
      if (lastTopId !== null) setConfetti(true)
      setLastTopId(top.id)
    }
  }, [players])

  useEffect(() => {
    if (confetti) {
      const t = setTimeout(() => setConfetti(false), 5000)
      return () => clearTimeout(t)
    }
  }, [confetti])

  // ── Display data ─────────────────────────
  const rankedOverall = rank(players)
  const activeKey     = activeTab !== "overall" ? activeTab as GameKey : null
  const displayList   = activeKey
    ? rankByGame(players, activeKey)
    : rankedOverall

  const podiumPlayers = rankedOverall.slice(0, 3)

  // ── Stat cards ───────────────────────────
  const totalParticipants = players.length
  const highScore = players.length > 0 ? Math.max(...players.map((p) => p.total)) : 0

  return (
    <div className="min-h-screen gdg-bg">
      <ConfettiEffect trigger={confetti} />

      {/* ── Header ───────────────────────── */}
      <header className="border-b border-white/8 glass sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* GDG Logo + Title */}
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              {["#4285F4","#EA4335","#FBBC04","#34A853"].map((c, i) => (
                <div key={i} className="w-3 h-3 rounded-full animate-pulse-slow" style={{ background: c, animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
            <div>
              <div className="text-xs text-white/40 font-medium tracking-wider uppercase">Google Developer Groups</div>
              <div className="text-white font-bold text-lg leading-tight" style={{ fontFamily: "'Google Sans', sans-serif" }}>
                Guess &amp; Match
              </div>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {isLive && (
              <div className="flex items-center gap-1.5 text-xs text-green-400">
                <Radio size={12} className="animate-pulse" />
                <span>Live</span>
              </div>
            )}
            <div className="text-white/40 text-xs hidden sm:block">
              {now.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" })}
            </div>
            <Link
              href="/admin"
              className="flex items-center gap-2 glass px-3 py-2 rounded-lg text-white/60 hover:text-white text-sm transition-all hover:border-white/20 border border-transparent"
            >
              <Settings size={14} />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* ── Hero / Event Info ─────────────── */}
        <div className="text-center space-y-2">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-black gradient-text"
            style={{ fontFamily: "'Google Sans', sans-serif" }}
          >
            Leaderboard
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-white/40 text-sm"
          >
            March 24, 2026 · Guess &amp; Match Booth
          </motion.p>
        </div>

        {/* ── Stat cards ───────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3 sm:gap-4"
        >
          {[
            { label: "Players", value: totalParticipants, icon: <Users size={16} />, color: "#4285F4" },
            { label: "High Score", value: highScore,       icon: "🏆",               color: "#FBBC04" },
            { label: "Games",     value: 3,                icon: "🎮",               color: "#34A853" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="glass rounded-2xl px-4 py-4 flex flex-col items-center gap-1"
              style={{ borderTop: `2px solid ${stat.color}44` }}
            >
              <div className="text-white/40 text-sm" style={{ color: stat.color }}>{stat.icon}</div>
              <div className="text-2xl font-black text-white">{stat.value}</div>
              <div className="text-white/40 text-xs uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* ── Podium ───────────────────────── */}
        {activeTab === "overall" && players.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass rounded-3xl p-6 overflow-hidden relative"
            style={{ background: "linear-gradient(to bottom, rgba(66,133,244,0.08), rgba(255,255,255,0.02))" }}
          >
            <div className="absolute top-4 right-6 text-white/20 text-xs uppercase tracking-wider">Top 3</div>
            <PodiumStand players={podiumPlayers} />
          </motion.section>
        )}

        {/* ── Game info banners (non-overall tabs) ── */}
        {activeTab !== "overall" && (() => {
          const game = GAMES.find((g) => g.key === activeTab)!
          return (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass rounded-2xl px-5 py-4 flex items-center gap-4"
              style={{ borderLeft: `4px solid ${game.color}` }}
            >
              <div className="text-3xl">{game.icon}</div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-white font-bold">{game.label}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: game.color + "22", color: game.color }}>
                    {game.tag}
                  </span>
                </div>
                <p className="text-white/50 text-sm">{game.description}</p>
                <p className="text-white/30 text-xs mt-1">⏱ 1 min · +5 Complete · +1 Incomplete</p>
              </div>
            </motion.div>
          )
        })()}

        {/* ── Tabs + Rankings ──────────────── */}
        <section>
          <GameTabs activeTab={activeTab} onTabChange={(t) => setActiveTab(t as Tab)} />

          {players.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 gap-4 text-center"
            >
              <div className="text-6xl">🏁</div>
              <div className="text-white/60 text-lg font-semibold">No players yet</div>
              <p className="text-white/30 text-sm max-w-xs">
                Head to the <strong>Admin</strong> panel to add the first contestant!
              </p>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="space-y-2">
                {displayList.map((player, i) => (
                  <PlayerCard
                    key={player.id}
                    player={player}
                    index={i}
                    highlightKey={activeKey ?? undefined}
                  />
                ))}
              </div>
            </AnimatePresence>
          )}
        </section>

        {/* ── Footer ───────────────────────── */}
        <footer className="text-center text-white/20 text-xs py-4">
          GDG Guess &amp; Match · Booth Leaderboard · March 24, 2026
        </footer>
      </main>
    </div>
  )
}
