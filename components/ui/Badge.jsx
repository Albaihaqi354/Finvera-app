"use client"
import { cn } from '@/lib/utils/cn'

const tones = {
  neutral:  'bg-ink/5 text-ink-muted border-hairline',
  positive: 'bg-positive/10 text-positive border-positive/20',
  negative: 'bg-negative/10 text-negative border-negative/20',
  accent:   'bg-accent/10 text-accent border-accent/20',
  outline:  'bg-transparent text-ink-muted border-hairline',
}

/**
 * Badge — small labeled chip for status / category / type indicators.
 * tone: neutral | positive | negative | accent | outline
 */
export function Badge({ tone = 'neutral', className, children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium',
        tones[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}

export default Badge
