"use client"
import { useEffect, useRef, useState } from 'react'

const prefersReducedMotion = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * useCountUp — animates a number from its previous value toward `target`
 * using requestAnimationFrame (easeOutCubic). Respects prefers-reduced-motion
 * (jumps instantly). No dependencies.
 *
 * @param {number} target                                 final numeric value
 * @param {{ duration?: number, enabled?: boolean }} [opts]
 *   - duration: ms (default 700)
 *   - enabled:  when false (e.g. balance hidden) the value jumps to target
 * @returns {number} current animated value
 */
export function useCountUp(target, { duration = 700, enabled = true } = {}) {
  const [value, setValue] = useState(() => (enabled ? 0 : target))
  const fromRef = useRef(0)
  const rafRef = useRef()

  useEffect(() => {
    // Non-animated paths: jump straight to target.
    if (!enabled || prefersReducedMotion()) {
      setValue(target)
      fromRef.current = target
      return
    }

    const from = fromRef.current
    if (from === target) {
      setValue(target)
      return
    }

    const start = performance.now()
    cancelAnimationFrame(rafRef.current)

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3) // easeOutCubic
      setValue(from + (target - from) * eased)
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        fromRef.current = target
        setValue(target)
      }
    }
    rafRef.current = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(rafRef.current)
  }, [target, duration, enabled])

  return value
}

export default useCountUp
