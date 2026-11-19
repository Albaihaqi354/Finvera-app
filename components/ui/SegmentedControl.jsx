"use client"
import { cn } from '@/lib/utils/cn'

/**
 * SegmentedControl — mutually-exclusive pill toggle for small option sets
 * (e.g. Expense/Income, view switches). Controlled.
 *
 * @param {{key:string, label:ReactNode}[]} options
 * @param {string} value    active key
 * @param {(key:string)=>void} onChange
 * @param {'sm'|'md'} size
 */
export function SegmentedControl({ options, value, onChange, size = 'md', className }) {
  return (
    <div className={cn('inline-flex items-center bg-ink/5 rounded-lg p-1 gap-1', className)}>
      {options.map((o) => {
        const active = o.key === value
        return (
          <button
            key={o.key}
            type="button"
            onClick={() => onChange(o.key)}
            className={cn(
              'rounded-md font-medium transition-colors cursor-pointer',
              size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
              active ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export default SegmentedControl
