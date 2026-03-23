"use client"

import { motion } from "framer-motion"
import { GameKey } from "@/lib/types"
import clsx from "clsx"

type Tab = "overall" | GameKey

interface Props {
  activeTab:    Tab
  onTabChange:  (tab: Tab) => void
}

const ALL_TABS: { key: Tab; label: string; icon: string; color: string }[] = [
  { key: "overall",      label: "Overall",           icon: "🏆", color: "#FBBC04" },
  { key: "gcpMatch",     label: "GCP Memory Match",  icon: "☁️", color: "#4285F4" },
  { key: "notARobot",    label: "Not a Robot",        icon: "🤖", color: "#EA4335" },
  { key: "passwordGame", label: "Password Power-Up",  icon: "🔐", color: "#34A853" },
]

export default function GameTabs({ activeTab, onTabChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2 justify-center mb-8">
      {ALL_TABS.map((tab) => {
        const isActive = activeTab === tab.key
        return (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className={clsx(
              "relative flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 border",
              isActive
                ? "text-white border-transparent"
                : "text-white/50 border-white/10 hover:text-white/80 hover:border-white/20 glass"
            )}
            style={isActive
              ? { background: tab.color + "22", borderColor: tab.color + "55", color: "white", boxShadow: `0 0 20px ${tab.color}33` }
              : {}
            }
          >
            {isActive && (
              <motion.div
                layoutId="tab-pill"
                className="absolute inset-0 rounded-full -z-10"
                style={{ background: tab.color + "18", border: `1px solid ${tab.color}44` }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
            {isActive && (
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: tab.color }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
