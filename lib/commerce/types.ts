// Core e-commerce types

export interface Money {
  amount: number
  currencyCode: 'EUR'
}

export interface Image {
  url: string
  alt?: string
}

export interface Product {
  id: string
  handle: string
  title: string
  description: string
  images: Image[]
  weekendPrice: Money
  collectionHandles: string[]
  tags?: string[]
  whatIncluded?: string[]
}

export interface Collection {
  handle: string
  title: string
  description?: string
  heroImage?: Image
}

// Configurator types

export type ConfiguratorSlot = 'vase' | 'napkin' | 'candleholder'

export interface ConfiguratorOption {
  id: string
  slot: ConfiguratorSlot
  title: string
  image: Image
  promptHint: string
}

export interface LocationPreset {
  id: string
  title: string
  image: Image
}

// Cart types

export interface CartLineProduct {
  type: 'product'
  productHandle: string
  quantity: number
}

export interface CartLineConfiguredSet {
  type: 'configured_set'
  selections: {
    vaseOptionId: string
    napkinOptionId: string
    candleholderOptionId: string
  }
  location: {
    type: 'preset' | 'upload'
    presetId?: string
    uploadPath?: string
  }
  previewUrl?: string
}

export type CartLine = CartLineProduct | CartLineConfiguredSet

// Request form

export interface RequestForm {
  name: string
  email: string
  phone?: string
  weekendDateISO: string
  notes?: string
  cart: CartLine[]
}
