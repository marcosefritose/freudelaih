import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container-custom py-16 md:py-24">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-charcoal mb-6">Seite nicht gefunden</h1>
        <p className="text-xl text-muted-gray mb-8">
          Die gesuchte Seite existiert leider nicht oder wurde verschoben.
        </p>
        <Link href="/" className="btn-primary">
          Zur Startseite
        </Link>
      </div>
    </div>
  )
}
