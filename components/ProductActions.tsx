'use client'

import Image from 'next/image'
import { useCart } from '@/lib/cart/store'
import { Product } from '@/lib/commerce/types'
import { useState } from 'react'

interface ProductActionsProps {
  product: Product
}

export default function ProductActions({ product }: ProductActionsProps) {
  const [added, setAdded] = useState(false)
  const addProduct = useCart((state) => state.addProduct)

  const handleAddToCart = () => {
    addProduct(product.handle)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="space-y-4">
      <button onClick={handleAddToCart} className="btn-primary w-full">
        {added ? '✓ Hinzugefügt!' : 'Zur Anfrage hinzufügen'}
      </button>
      <p className="text-sm text-muted-gray text-center">
        Füge Artikel zu deiner Anfrage hinzu. Wir melden uns nach Prüfung.
      </p>
    </div>
  )
}
