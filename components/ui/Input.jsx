"use client"
import { cn } from '@/lib/utils/cn'

/**
 * Input — flat text input with optional label, left icon, right slot, and
 * error/hint text. Use the existing CurrencyInput for currency-formatted fields.
 */
export function Input({ label, error, hint, leftIcon, rightSlot, id, className, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-ink-muted">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint pointer-events-none flex items-center">
            {leftIcon}
          </span>
        )}
        <input
          id={id}
          className={cn(
            'w-full h-11 bg-surface border rounded-lg text-sm text-ink placeholder:text-ink-faint outline-none transition-colors disabled:opacity-50',
            leftIcon ? 'pl-10' : 'pl-3.5',
            rightSlot ? 'pr-10' : 'pr-3.5',
            error ? 'border-negative focus:border-negative' : 'border-hairline focus:border-ink/40',
            className,
          )}
          {...props}
        />
        {rightSlot && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center text-ink-faint">
            {rightSlot}
          </span>
        )}
      </div>
      {error ? (
        <p className="text-xs text-negative">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-faint">{hint}</p>
      ) : null}
    </div>
  )
}

export default Input
