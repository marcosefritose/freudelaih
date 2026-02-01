import Image from 'next/image'
import { getCommerceAdapter } from '@/lib/commerce'
import { notFound } from 'next/navigation'
import ProductActions from '@/components/ProductActions'

export default async function ProductPage({ params }: { params: { handle: string } }) {
  const adapter = getCommerceAdapter()
  const product = await adapter.getProduct(params.handle)

  if (!product) {
    notFound()
  }

  return (
    <>
      {/* Product Detail */}
      <section className="py-12 md:py-20">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-card overflow-hidden shadow-card">
                <Image
                  src={product.images[0]?.url || '/mock/placeholder.jpg'}
                  alt={product.images[0]?.alt || product.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-4">
                  {product.images.slice(1, 5).map((image, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden">
                      <Image
                        src={image.url}
                        alt={image.alt || `${product.title} ${idx + 2}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-charcoal mb-4">{product.title}</h1>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-charcoal">
                    {product.weekendPrice.amount}€
                  </span>
                  <span className="text-muted-gray">pro Wochenende</span>
                </div>
              </div>

              <div className="prose prose-lg max-w-none">
                <p className="text-muted-gray leading-relaxed">{product.description}</p>
              </div>

              {product.whatIncluded && product.whatIncluded.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold text-charcoal mb-4">Was ist dabei?</h3>
                  <ul className="space-y-2">
                    {product.whatIncluded.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-charcoal mt-1">✓</span>
                        <span className="text-muted-gray">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <ProductActions product={product} />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
