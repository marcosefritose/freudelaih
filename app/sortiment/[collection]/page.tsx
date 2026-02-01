import Link from 'next/link'
import Image from 'next/image'
import { getCommerceAdapter } from '@/lib/commerce'
import { notFound } from 'next/navigation'

export default async function CollectionPage({ params }: { params: { collection: string } }) {
  const adapter = getCommerceAdapter()
  const collections = await adapter.listCollections()
  const collection = collections.find((c) => c.handle === params.collection)

  if (!collection) {
    notFound()
  }

  const products = await adapter.listProductsByCollection(params.collection)

  return (
    <>
      {/* Collection Header */}
      <section className="section-beige py-16 md:py-20">
        <div className="container-custom text-center">
          <h1 className="text-charcoal mb-4">{collection.title}</h1>
          {collection.description && (
            <p className="text-xl text-muted-gray max-w-2xl mx-auto">{collection.description}</p>
          )}
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-16 md:py-20">
        <div className="container-custom">
          {products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xl text-muted-gray">
                Keine Produkte in dieser Kategorie gefunden.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <Link
                  key={product.handle}
                  href={`/produkt/${product.handle}`}
                  className="card group"
                >
                  <div className="relative aspect-square">
                    <Image
                      src={product.images[0]?.url || '/mock/placeholder.jpg'}
                      alt={product.images[0]?.alt || product.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-charcoal mb-2">{product.title}</h3>
                    <p className="text-muted-gray text-sm mb-4 line-clamp-2">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-charcoal">
                        ab {product.weekendPrice.amount}€
                      </span>
                      <span className="text-sm text-muted-gray">Wochenende</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
