"use client"
import { cn } from '@/lib/utils/cn'

/**
 * Tabs — underline-style controlled tabs.
 *
 * @param {{key:string, label:ReactNode, count?:number}[]} tabs
 * @param {string} value    active key
 * @param {(key:string)=>void} onChange
 */
export function Tabs({ tabs, value, onChange, className }) {
  return (
    <div className={cn('flex gap-6 border-b border-hairline overflow-x-auto', className)}>
      {tabs.map((t) => {
        const active = t.key === value
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onChange(t.key)}
            className={cn(
              'relative pb-2.5 -mb-px text-sm font-medium transition-colors cursor-pointer border-b-2 whitespace-nowrap',
              active ? 'border-ink text-ink' : 'border-transparent text-ink-muted hover:text-ink',
            )}
          >
            {t.label}
            {'count' in t && t.count != null && (
              <span className="ml-1.5 text-xs text-ink-faint tabular-nums">{t.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
