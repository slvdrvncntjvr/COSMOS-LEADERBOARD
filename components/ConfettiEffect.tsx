"use client"

import { useEffect, useRef } from "react"
import confetti from "canvas-confetti"

interface Props { trigger: boolean }

export default function ConfettiEffect({ trigger }: Props) {
  const firedRef = useRef(false)

  useEffect(() => {
    if (!trigger || firedRef.current) return
    firedRef.current = true

    const duration = 3500
    const end      = Date.now() + duration

    const colors   = ["#4285F4", "#EA4335", "#FBBC04", "#34A853"]

    const frame = () => {
      confetti({ particleCount: 4, angle: 60,  spread: 55, origin: { x: 0 }, colors })
      confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 }, colors })
      if (Date.now() < end) requestAnimationFrame(frame)
    }

    frame()
    return () => { firedRef.current = false }
  }, [trigger])

  return null
}
