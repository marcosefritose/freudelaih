import Link from 'next/link'

export default function RequestSuccessPage() {
  return (
    <div className="container-custom py-16 md:py-24">
      <div className="max-w-2xl mx-auto text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
          <svg
            className="w-10 h-10 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-charcoal mb-6">Danke für deine Anfrage!</h1>

        <p className="text-xl text-muted-gray mb-8 leading-relaxed">
          Wir haben deine Anfrage erhalten und melden uns nach Prüfung bei dir. Das dauert in der
          Regel nicht länger als 24 Stunden.
        </p>

        <div className="bg-warm-beige rounded-card p-8 mb-8">
          <h3 className="text-xl font-semibold text-charcoal mb-4">So geht es weiter:</h3>
          <ol className="text-left text-muted-gray space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-charcoal text-white rounded-full flex items-center justify-center flex-shrink-0 text-sm">
                1
              </span>
              <span>Wir prüfen die Verfügbarkeit deiner gewünschten Artikel.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-charcoal text-white rounded-full flex items-center justify-center flex-shrink-0 text-sm">
                2
              </span>
              <span>Du erhältst eine Bestätigung mit allen Details per E-Mail.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 bg-charcoal text-white rounded-full flex items-center justify-center flex-shrink-0 text-sm">
                3
              </span>
              <span>Nach deiner Bestätigung reservieren wir die Artikel für dich.</span>
            </li>
          </ol>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/" className="btn-primary">
            Zur Startseite
          </Link>
          <Link href="/sortiment/bars-stationen" className="btn-secondary">
            Weiter stöbern
          </Link>
        </div>
      </div>
    </div>
  )
}
