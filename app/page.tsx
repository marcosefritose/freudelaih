import Link from 'next/link'
import Image from 'next/image'
import { getCommerceAdapter } from '@/lib/commerce'

export default async function Home() {
  const adapter = getCommerceAdapter()
  const collections = await adapter.listCollections()

  return (
    <>
      {/* Hero Section */}
      <section className="section-beige">
        <div className="container-custom py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text Content */}
            <div className="space-y-6">
              <h1 className="text-charcoal">
                Miete Eventdeko, die <br />
                Freude schenkt
              </h1>
              <p className="text-xl text-muted-gray leading-relaxed">
                Von mobilen Bars bis zu individueller Tischdekoration – gestalte dein Event so
                einzigartig wie du selbst.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link href="/sortiment/bars-stationen" className="btn-primary">
                  Sortiment entdecken
                </Link>
                <Link href="/deko-konfigurator" className="btn-secondary">
                  Deko konfigurieren
                </Link>
              </div>
            </div>

            {/* Right: Hero Image */}
            <div className="relative aspect-[4/3] rounded-card overflow-hidden shadow-card">
              <Image
                src="/mock/placeholder.svg"
                alt="FreudeLeih Eventdeko"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Collections Grid */}
      <section className="py-16 md:py-24">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-charcoal mb-4">Unser Sortiment</h2>
            <p className="text-xl text-muted-gray max-w-2xl mx-auto">
              Entdecke unsere vielfältige Auswahl an Eventdeko für jeden Anlass
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {collections.map((collection) => (
              <Link
                key={collection.handle}
                href={`/sortiment/${collection.handle}`}
                className="card group"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={collection.heroImage?.url || '/mock/placeholder.jpg'}
                    alt={collection.heroImage?.alt || collection.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-2xl text-charcoal mb-2">{collection.title}</h3>
                  <p className="text-muted-gray mb-4">{collection.description}</p>
                  <span className="btn-link group-hover:underline">Zur Kategorie →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Configurator CTA */}
      <section className="section-beige py-16 md:py-24">
        <div className="container-custom">
          <div className="card max-w-4xl mx-auto">
            <div className="p-8 md:p-12 text-center">
              <h2 className="text-charcoal mb-4">Tischdekoration konfigurieren</h2>
              <p className="text-xl text-muted-gray mb-8 max-w-2xl mx-auto">
                Stelle dir deine perfekte Tischdeko zusammen und visualisiere sie direkt in deiner
                Location – powered by KI.
              </p>
              <Link href="/deko-konfigurator" className="btn-primary">
                Jetzt konfigurieren
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Teaser */}
      <section className="py-16 md:py-24">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-charcoal mb-6">Wir bringen Freude zu deinem Event</h2>
            <p className="text-lg text-muted-gray leading-relaxed">
              FreudeLeih vermietet stilvolle Eventdeko für Hochzeiten, Geburtstage und besondere
              Anlässe. Unsere sorgfältig ausgewählten Stücke verleihen deiner Feier den besonderen
              Touch – ganz ohne Stress bei Kauf und Lagerung.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
