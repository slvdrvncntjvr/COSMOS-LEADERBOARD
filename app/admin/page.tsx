"use client"

import { useLeaderboardStore, lsLoad, initLocalStorageListener } from "@/lib/store"
import { isFirebaseConfigured, subscribeToPlayers }               from "@/lib/firebase"
import { useEffect, useState } from "react"
import AdminLogin  from "@/components/AdminLogin"
import AdminPanel  from "@/components/AdminPanel"

export default function AdminPage() {
  const { isAdmin, setPlayers, checkAdminSession } = useLeaderboardStore()
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      await checkAdminSession()
      if (mounted) setAuthReady(true)
    })()
    return () => { mounted = false }
  }, [checkAdminSession])

  // Hydrate data (same as leaderboard page)
  useEffect(() => {
    if (isFirebaseConfigured()) {
      return subscribeToPlayers((p) => setPlayers(p))
    } else {
      setPlayers(lsLoad())
      return initLocalStorageListener(setPlayers)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!authReady) {
    return (
      <div className="min-h-screen gdg-bg flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-white/30 border-t-white animate-spin" />
      </div>
    )
  }

  return isAdmin ? <AdminPanel /> : <AdminLogin />
}
