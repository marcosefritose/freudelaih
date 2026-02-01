import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-charcoal text-white mt-24">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-bold mb-4">FreudeLeih</h3>
            <p className="text-gray-300 leading-relaxed">
              Miete stilvolle Eventdeko für deine unvergessliche Feier. Von Bars bis Tischdekoration
              – wir machen dein Event besonders.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Schnellzugriff</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/sortiment/bars-stationen"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Sortiment
                </Link>
              </li>
              <li>
                <Link
                  href="/deko-konfigurator"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Deko Konfigurator
                </Link>
              </li>
              <li>
                <Link href="/anfrage" className="text-gray-300 hover:text-white transition-colors">
                  Anfrage
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Kontakt</h4>
            <ul className="space-y-2 text-gray-300">
              <li>Email: info@freudelaih.de</li>
              <li>Telefon: +49 123 456789</li>
              <li className="pt-4 text-sm">
                © {new Date().getFullYear()} FreudeLeih. Alle Rechte vorbehalten.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
