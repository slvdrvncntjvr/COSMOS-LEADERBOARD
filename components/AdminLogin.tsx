"use client"

import { useState, type FormEvent } from "react"
import { motion, AnimatePresence }     from "framer-motion"
import { useLeaderboardStore }          from "@/lib/store"
import { ShieldCheck, KeyRound }        from "lucide-react"

export default function AdminLogin() {
  const login = useLeaderboardStore((s) => s.login)
  const [password, setPassword] = useState("")
  const [shake, setShake]   = useState(false)
  const [error, setError]   = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!password.trim()) {
      setError("Password is required")
      return
    }

    setLoading(true)
    setError("")

    const result = await login(password)
    if (!result.ok) {
      setShake(true)
      setError(result.error ?? "Invalid admin password")
      setPassword("")
      setTimeout(() => setShake(false), 600)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen gdg-bg flex items-center justify-center p-4">
      {/* Ambient background dots */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {["#4285F4","#EA4335","#FBBC04","#34A853"].map((c, i) => (
          <div
            key={i}
            className="absolute w-80 h-80 rounded-full opacity-10 blur-3xl"
            style={{
              background: c,
              top:  `${[10, 60, 20, 70][i]}%`,
              left: `${[10, 70, 80, 20][i]}%`,
              transform: "translate(-50%, -50%)",
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative w-full max-w-sm"
      >
        {/* Card */}
        <motion.div
          animate={shake ? { x: [0, -12, 12, -12, 12, -8, 8, 0] } : {}}
          transition={{ duration: 0.5 }}
          className="glass rounded-3xl p-8 space-y-7"
          style={{ border: "1px solid rgba(255,255,255,0.1)" }}
        >
          {/* GDG header */}
          <div className="text-center">
            <div className="flex justify-center gap-2 mb-4">
              {["#4285F4","#EA4335","#FBBC04","#34A853"].map((c, i) => (
                <motion.div
                  key={i}
                  className="w-4 h-4 rounded-full"
                  style={{ background: c }}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
                />
              ))}
            </div>
            <div className="text-white/40 text-xs uppercase tracking-widest mb-1">Google Developer Groups</div>
            <h1 className="text-white text-2xl font-black" style={{ fontFamily: "'Google Sans', sans-serif" }}>Admin Access</h1>
            <p className="text-white/40 text-sm mt-1">Enter admin password to continue</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <label className="block text-white/60 text-sm mb-2 font-medium">Admin Password</label>
            <div className="relative">
              <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/30 focus:border-gdg-blue/60 focus:bg-white/8 transition-all"
                placeholder="Enter admin password"
              />
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-red-400 text-sm text-center"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #4285F4, #34A853)" }}
            >
              {loading
                ? <div className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                : <><ShieldCheck size={16} /> Sign In</>}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </div>
  )
}
