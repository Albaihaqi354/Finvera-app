"use client"
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

/**
 * Select — styled native <select> wrapper (reliable + accessible). Renders a
 * Lucide chevron over the native control.
 */
export function Select({ label, id, className, children, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-ink-muted">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          className={cn(
            'w-full h-11 appearance-none bg-surface border border-hairline rounded-lg pl-3.5 pr-9 text-sm text-ink outline-none transition-colors focus:border-ink/40 cursor-pointer disabled:opacity-50',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          size={16}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint pointer-events-none"
        />
      </div>
    </div>
  )
}

export default Select
