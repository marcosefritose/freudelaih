import { CommerceAdapter } from './adapter'
import { Product, Collection, ConfiguratorOption, LocationPreset } from './types'
import collectionsData from '@/mock-data/collections.json'
import productsData from '@/mock-data/products.json'
import configOptionsData from '@/mock-data/config-options.json'
import locationsData from '@/mock-data/locations.json'

export class MockCommerceAdapter implements CommerceAdapter {
  async listCollections(): Promise<Collection[]> {
    return collectionsData as Collection[]
  }

  async listProductsByCollection(collectionHandle: string): Promise<Product[]> {
    const products = productsData as Product[]
    return products.filter((p) => p.collectionHandles.includes(collectionHandle))
  }

  async getProduct(handle: string): Promise<Product | null> {
    const products = productsData as Product[]
    return products.find((p) => p.handle === handle) || null
  }

  async listConfiguratorOptions(): Promise<ConfiguratorOption[]> {
    return configOptionsData as ConfiguratorOption[]
  }

  async listLocationPresets(): Promise<LocationPreset[]> {
    return locationsData as LocationPreset[]
  }
}
