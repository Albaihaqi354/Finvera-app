"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

/**
 * SiteNav — sticky landing page navigation.
 * Minimal: logo left, two CTAs right, mobile drawer.
 * Becomes slightly elevated (bg + border) once the user scrolls.
 */
export function SiteNav() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setMobileOpen(false) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-200',
          scrolled
            ? 'bg-background/95 backdrop-blur-sm border-b border-hairline'
            : 'bg-transparent',
        )}
      >
        <div className="max-w-[1360px] mx-auto px-6 md:px-10 lg:px-16 h-16 flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center group">
            <Image
              src="/image/logo-black.png"
              alt="Finvera"
              width={96}
              height={32}
              className="h-8 w-auto dark:hidden object-contain"
              priority
            />
            <Image
              src="/image/logo-white.png"
              alt="Finvera"
              width={96}
              height={32}
              className="h-8 w-auto hidden dark:block object-contain"
              priority
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-2">
            <Link
              href="/auth/signin"
              className="h-9 px-4 inline-flex items-center text-sm font-medium text-ink-muted hover:text-ink transition-colors rounded-lg hover:bg-ink/5"
            >
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              className="h-9 px-5 inline-flex items-center text-sm font-semibold bg-ink text-surface rounded-lg border border-ink hover:bg-ink/90 transition-colors"
            >
              Get Started
            </Link>
          </nav>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-ink/5 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-ink/20 backdrop-blur-[2px] md:hidden"
            onClick={() => setMobileOpen(false)}
          />
          {/* Panel */}
          <div className="fixed top-16 left-0 right-0 z-50 bg-background border-b border-hairline px-6 py-5 flex flex-col gap-3 md:hidden animate-fade-in">
            <Link
              href="/auth/signin"
              onClick={() => setMobileOpen(false)}
              className="h-12 flex items-center justify-center text-sm font-medium text-ink border border-hairline rounded-lg hover:bg-ink/5 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              onClick={() => setMobileOpen(false)}
              className="h-12 flex items-center justify-center text-sm font-semibold bg-ink text-surface rounded-lg hover:bg-ink/90 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </>
      )}
    </>
  )
}
