"use client"
import { cn } from '@/lib/utils/cn'

/**
 * Panel — flat surface with a hairline border. The editorial replacement
 * for heavy rounded-3xl cards. Use `interactive` for hover affordance on
 * clickable panels.
 */
export function Panel({ as: Comp = 'div', interactive = false, className, ...props }) {
  return (
    <Comp
      className={cn(
        'bg-surface border border-hairline rounded-lg',
        interactive && 'transition-colors hover:border-ink/15 hover:bg-ink/[0.015]',
        className,
      )}
      {...props}
    />
  )
}

export default Panel
