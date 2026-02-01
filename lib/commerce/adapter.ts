import { Product, Collection, ConfiguratorOption, LocationPreset } from './types'

export interface CommerceAdapter {
  listCollections(): Promise<Collection[]>
  listProductsByCollection(collectionHandle: string): Promise<Product[]>
  getProduct(handle: string): Promise<Product | null>
  listConfiguratorOptions(): Promise<ConfiguratorOption[]>
  listLocationPresets(): Promise<LocationPreset[]>
}
