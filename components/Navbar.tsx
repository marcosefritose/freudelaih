'use client'

import Link from 'next/link'
import { useCart } from '@/lib/cart/store'
import { useState } from 'react'

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const totalLines = useCart((state) => state.getTotalLines())

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="container-custom">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold text-charcoal">
            FreudeLeih
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/sortiment/bars-stationen"
              className="text-charcoal hover:text-muted-gray transition-colors"
            >
              Sortiment
            </Link>
            <Link
              href="/deko-konfigurator"
              className="text-charcoal hover:text-muted-gray transition-colors"
            >
              Konfigurator
            </Link>
            <Link
              href="/anfrage"
              className="relative text-charcoal hover:text-muted-gray transition-colors"
            >
              Anfrage
              {totalLines > 0 && (
                <span className="absolute -top-2 -right-3 bg-charcoal text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {totalLines}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-4">
            <Link
              href="/sortiment/bars-stationen"
              className="block text-charcoal hover:text-muted-gray transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Sortiment
            </Link>
            <Link
              href="/deko-konfigurator"
              className="block text-charcoal hover:text-muted-gray transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Konfigurator
            </Link>
            <Link
              href="/anfrage"
              className="block text-charcoal hover:text-muted-gray transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Anfrage {totalLines > 0 && `(${totalLines})`}
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}
