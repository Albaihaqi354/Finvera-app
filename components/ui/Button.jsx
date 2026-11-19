"use client"
import { cn } from '@/lib/utils/cn'

/**
 * Button — editorial flat button. Supports polymorphic rendering via `as`
 * (e.g. <Button as={Link} href="...">) so it can act as a link.
 *
 * variant: primary | accent | secondary | outline | ghost | danger
 * size:    sm | md | lg | icon
 */
const base =
  'inline-flex items-center justify-center gap-2 font-medium rounded-lg outline-none ' +
  'transition-colors focus-visible:ring-2 focus-visible:ring-ink/15 ' +
  'disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap'

const variants = {
  primary:   'bg-ink text-surface border border-ink hover:bg-ink/90',
  accent:    'bg-accent text-white border border-accent hover:opacity-90',
  secondary: 'bg-surface text-ink border border-hairline hover:border-ink/25 hover:bg-ink/[0.02]',
  outline:   'bg-transparent text-ink border border-ink/15 hover:border-ink/30 hover:bg-ink/[0.02]',
  ghost:     'bg-transparent text-ink border border-transparent hover:bg-ink/5',
  danger:    'bg-negative text-white border border-negative hover:opacity-90',
}

const sizes = {
  sm:   'h-9 px-3 text-sm',
  md:   'h-10 px-4 text-sm',
  lg:   'h-12 px-6 text-[15px]',
  icon: 'h-10 w-10',
}

export function Button({
  as: Comp = 'button',
  variant = 'primary',
  size = 'md',
  className,
  leftIcon,
  rightIcon,
  children,
  ...props
}) {
  return (
    <Comp className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {leftIcon}
      {children}
      {rightIcon}
    </Comp>
  )
}

export default Button
