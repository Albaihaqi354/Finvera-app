"use client"
import { cn } from '@/lib/utils/cn'

/**
 * Skeleton — theme-aware shimmer placeholder. Uses --hairline tokens so it
 * reads correctly in light and dark. Pair with the `animate-shimmer` token.
 */
export function Skeleton({ className, style, ...props }) {
  return (
    <div
      className={cn('rounded-md animate-shimmer', className)}
      style={{
        background:
          'linear-gradient(90deg, var(--hairline) 25%, var(--hairline-strong) 37%, var(--hairline) 63%)',
        backgroundSize: '400% 100%',
        ...style,
      }}
      {...props}
    />
  )
}

export default Skeleton
