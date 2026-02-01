'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCart } from '@/lib/cart/store'
import { Product, CartLine, CartLineProduct, CartLineConfiguredSet } from '@/lib/commerce/types'

// Import products for price lookup
import productsData from '@/mock-data/products.json'

const CONFIGURED_SET_PRICE = 89

export default function RequestPage() {
  const router = useRouter()
  const { lines, removeProduct, updateProductQuantity, removeConfiguredSet, clearCart } = useCart()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    weekendDateISO: '',
    notes: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const products = productsData as Product[]

  const getProductByHandle = (handle: string): Product | undefined => {
    return products.find((p) => p.handle === handle)
  }

  const calculateTotal = (): number => {
    return lines.reduce((total, line) => {
      if (line.type === 'product') {
        const product = getProductByHandle(line.productHandle)
        if (product) {
          return total + product.weekendPrice.amount * line.quantity
        }
      } else if (line.type === 'configured_set') {
        return total + CONFIGURED_SET_PRICE
      }
      return total
    }, 0)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch('/api/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          cart: lines,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Anfrage konnte nicht gesendet werden.')
      }

      // Clear cart and redirect to success
      clearCart()
      router.push('/anfrage/gesendet')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Don't render until mounted (to avoid hydration mismatch with localStorage)
  if (!mounted) {
    return (
      <div className="container-custom py-12 md:py-20">
        <div className="text-center">
          <p className="text-muted-gray">Lädt...</p>
        </div>
      </div>
    )
  }

  if (lines.length === 0) {
    return (
      <div className="container-custom py-12 md:py-20">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-charcoal mb-6">Deine Anfrage</h1>
          <p className="text-xl text-muted-gray mb-8">Du hast noch keine Artikel ausgewählt.</p>
          <Link href="/sortiment/bars-stationen" className="btn-primary">
            Sortiment entdecken
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container-custom py-12 md:py-20">
      <h1 className="text-charcoal text-center mb-12">Deine Anfrage</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Cart Items */}
        <div>
          <h2 className="text-2xl font-semibold text-charcoal mb-6">Ausgewählte Artikel</h2>
          <div className="space-y-4">
            {lines.map((line, idx) => (
              <CartLineItem
                key={idx}
                line={line}
                products={products}
                onRemove={() => {
                  if (line.type === 'product') {
                    removeProduct(line.productHandle)
                  } else {
                    removeConfiguredSet()
                  }
                }}
                onUpdateQuantity={(qty) => {
                  if (line.type === 'product') {
                    updateProductQuantity(line.productHandle, qty)
                  }
                }}
              />
            ))}
          </div>

          {/* Total */}
          <div className="border-t border-gray-200 mt-6 pt-6">
            <div className="flex justify-between text-xl font-semibold text-charcoal">
              <span>Gesamt (Wochenende)</span>
              <span>{calculateTotal()}€</span>
            </div>
            <p className="text-sm text-muted-gray mt-2">
              * Finale Preise werden nach Prüfung deiner Anfrage bestätigt.
            </p>
          </div>
        </div>

        {/* Request Form */}
        <div>
          <h2 className="text-2xl font-semibold text-charcoal mb-6">Deine Daten</h2>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-card text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="label">
                Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="input-field"
                placeholder="Dein Name"
              />
            </div>

            <div>
              <label htmlFor="email" className="label">
                E-Mail *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="input-field"
                placeholder="deine@email.de"
              />
            </div>

            <div>
              <label htmlFor="phone" className="label">
                Telefon (optional)
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="input-field"
                placeholder="+49 123 456789"
              />
            </div>

            <div>
              <label htmlFor="weekendDateISO" className="label">
                Event-Wochenende *
              </label>
              <input
                type="date"
                id="weekendDateISO"
                name="weekendDateISO"
                required
                value={formData.weekendDateISO}
                onChange={handleInputChange}
                className="input-field"
              />
              <p className="text-sm text-muted-gray mt-1">Wähle das Datum deines Events (Fr-So)</p>
            </div>

            <div>
              <label htmlFor="notes" className="label">
                Nachricht (optional)
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={4}
                value={formData.notes}
                onChange={handleInputChange}
                className="input-field resize-none"
                placeholder="Gibt es etwas, das wir wissen sollten?"
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? 'Wird gesendet...' : 'Anfrage absenden'}
            </button>

            <p className="text-sm text-muted-gray text-center">
              Wir melden uns innerhalb von 24 Stunden bei dir.
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

interface CartLineItemProps {
  line: CartLine
  products: Product[]
  onRemove: () => void
  onUpdateQuantity: (qty: number) => void
}

function CartLineItem({ line, products, onRemove, onUpdateQuantity }: CartLineItemProps) {
  if (line.type === 'product') {
    const product = products.find((p) => p.handle === line.productHandle)
    if (!product) return null

    return (
      <div className="card p-4 flex gap-4">
        <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
          <Image
            src={product.images[0]?.url || '/mock/placeholder.jpg'}
            alt={product.title}
            fill
            className="object-cover"
          />
        </div>
        <div className="flex-grow">
          <h3 className="font-semibold text-charcoal">{product.title}</h3>
          <p className="text-muted-gray">{product.weekendPrice.amount}€ / Wochenende</p>
          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={() => onUpdateQuantity(line.quantity - 1)}
              className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center"
            >
              -
            </button>
            <span>{line.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(line.quantity + 1)}
              className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center"
            >
              +
            </button>
          </div>
        </div>
        <button onClick={onRemove} className="text-muted-gray hover:text-red-500 p-2">
          ✕
        </button>
      </div>
    )
  }

  if (line.type === 'configured_set') {
    return (
      <div className="card p-4 flex gap-4">
        {line.previewUrl && (
          <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
            <Image
              src={line.previewUrl}
              alt="Konfigurierte Tischdeko"
              fill
              className="object-cover"
            />
          </div>
        )}
        <div className="flex-grow">
          <h3 className="font-semibold text-charcoal">Tischdeko Set (konfiguriert)</h3>
          <p className="text-muted-gray">{CONFIGURED_SET_PRICE}€ / Wochenende</p>
          <p className="text-sm text-muted-gray mt-1">Vase + Servietten + Kerzenhalter</p>
        </div>
        <button onClick={onRemove} className="text-muted-gray hover:text-red-500 p-2">
          ✕
        </button>
      </div>
    )
  }

  return null
}
