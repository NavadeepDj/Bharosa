import { useEffect, useRef, useState } from 'react'

interface AnimatedRupeeProps {
  value: number
  decimals?: number
  className?: string
}

export function AnimatedRupee({
  value,
  decimals = 0,
  className,
}: AnimatedRupeeProps) {
  const [displayValue, setDisplayValue] = useState(value)
  const prevValueRef = useRef(value)

  useEffect(() => {
    const startValue = prevValueRef.current
    if (startValue === value) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setDisplayValue(value)
      prevValueRef.current = value
      return
    }

    const duration = 320
    const startTime = performance.now()
    let frameId = 0

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      // Exponential ease-out
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      const next = startValue + (value - startValue) * eased
      prevValueRef.current = next
      setDisplayValue(next)

      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      } else {
        prevValueRef.current = value
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [value])

  const formatted = displayValue.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return <span className={className}>₹{formatted}</span>
}
