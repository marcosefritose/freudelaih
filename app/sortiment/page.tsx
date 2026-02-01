import Link from 'next/link'
import Image from 'next/image'
import { getCommerceAdapter } from '@/lib/commerce'

export default async function SortimentPage() {
  const adapter = getCommerceAdapter()
  const collections = await adapter.listCollections()

  return (
    <>
      {/* Header */}
      <section className="section-beige py-16 md:py-20">
        <div className="container-custom text-center">
          <h1 className="text-charcoal mb-4">Unser Sortiment</h1>
          <p className="text-xl text-muted-gray max-w-2xl mx-auto">
            Entdecke unsere vielfältige Auswahl an Eventdeko für jeden Anlass. Von mobilen Bars bis
            zu individueller Tischdekoration.
          </p>
        </div>
      </section>

      {/* Collections Grid */}
      <section className="py-16 md:py-20">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {collections.map((collection) => (
              <Link
                key={collection.handle}
                href={
                  collection.handle === 'tischdekoration'
                    ? '/deko-konfigurator'
                    : `/sortiment/${collection.handle}`
                }
                className="card group"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={collection.heroImage?.url || '/mock/placeholder.svg'}
                    alt={collection.heroImage?.alt || collection.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-charcoal mb-2">{collection.title}</h2>
                  <p className="text-muted-gray mb-4">{collection.description}</p>
                  <span className="btn-link group-hover:underline">
                    {collection.handle === 'tischdekoration'
                      ? 'Zum Konfigurator →'
                      : 'Zur Kategorie →'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
