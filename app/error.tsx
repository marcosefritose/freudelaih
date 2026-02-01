'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="container-custom py-16 md:py-24">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-charcoal mb-6">Etwas ist schiefgelaufen</h1>
        <p className="text-xl text-muted-gray mb-8">
          Es ist ein unerwarteter Fehler aufgetreten. Bitte versuche es erneut.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={reset} className="btn-primary">
            Erneut versuchen
          </button>
          <Link href="/" className="btn-secondary">
            Zur Startseite
          </Link>
        </div>
      </div>
    </div>
  )
}
