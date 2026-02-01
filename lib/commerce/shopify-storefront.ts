import { CommerceAdapter } from './adapter'
import { Product, Collection, ConfiguratorOption, LocationPreset, Money, Image } from './types'
import configOptionsData from '@/mock-data/config-options.json'
import locationsData from '@/mock-data/locations.json'

const STOREFRONT_API_VERSION = '2024-01'

interface ShopifyStorefrontConfig {
  domain: string
  storefrontAccessToken: string
}

export class ShopifyStorefrontAdapter implements CommerceAdapter {
  private config: ShopifyStorefrontConfig

  constructor(config: ShopifyStorefrontConfig) {
    this.config = config
  }

  private async query<T>(query: string, variables: Record<string, any> = {}): Promise<T> {
    const url = `https://${this.config.domain}/api/${STOREFRONT_API_VERSION}/graphql.json`

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': this.config.storefrontAccessToken,
      },
      body: JSON.stringify({ query, variables }),
    })

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.statusText}`)
    }

    const json = await response.json()
    if (json.errors) {
      throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`)
    }

    return json.data
  }

  async listCollections(): Promise<Collection[]> {
    const query = `
      query {
        collections(first: 20) {
          edges {
            node {
              id
              handle
              title
              description
              image {
                url
                altText
              }
            }
          }
        }
      }
    `

    const data = await this.query<{
      collections: {
        edges: Array<{
          node: {
            id: string
            handle: string
            title: string
            description: string
            image?: { url: string; altText?: string }
          }
        }>
      }
    }>(query)

    return data.collections.edges.map((edge) => ({
      handle: edge.node.handle,
      title: edge.node.title,
      description: edge.node.description,
      heroImage: edge.node.image
        ? { url: edge.node.image.url, alt: edge.node.image.altText }
        : undefined,
    }))
  }

  async listProductsByCollection(collectionHandle: string): Promise<Product[]> {
    const query = `
      query ($handle: String!) {
        collection(handle: $handle) {
          products(first: 50) {
            edges {
              node {
                id
                handle
                title
                description
                images(first: 5) {
                  edges {
                    node {
                      url
                      altText
                    }
                  }
                }
                variants(first: 1) {
                  edges {
                    node {
                      price {
                        amount
                        currencyCode
                      }
                    }
                  }
                }
                tags
              }
            }
          }
        }
      }
    `

    const data = await this.query<{
      collection: {
        products: {
          edges: Array<{
            node: {
              id: string
              handle: string
              title: string
              description: string
              images: {
                edges: Array<{
                  node: { url: string; altText?: string }
                }>
              }
              variants: {
                edges: Array<{
                  node: {
                    price: {
                      amount: string
                      currencyCode: string
                    }
                  }
                }>
              }
              tags: string[]
            }
          }>
        }
      }
    }>(query, { handle: collectionHandle })

    if (!data.collection) {
      return []
    }

    return data.collection.products.edges.map((edge) => {
      const node = edge.node
      const price = node.variants.edges[0]?.node.price

      return {
        id: node.id,
        handle: node.handle,
        title: node.title,
        description: node.description,
        images: node.images.edges.map((img) => ({
          url: img.node.url,
          alt: img.node.altText,
        })),
        weekendPrice: {
          amount: parseFloat(price.amount),
          currencyCode: 'EUR',
        },
        collectionHandles: [collectionHandle],
        tags: node.tags,
      }
    })
  }

  async getProduct(handle: string): Promise<Product | null> {
    const query = `
      query ($handle: String!) {
        product(handle: $handle) {
          id
          handle
          title
          description
          images(first: 5) {
            edges {
              node {
                url
                altText
              }
            }
          }
          variants(first: 1) {
            edges {
              node {
                price {
                  amount
                  currencyCode
                }
              }
            }
          }
          tags
        }
      }
    `

    const data = await this.query<{
      product: {
        id: string
        handle: string
        title: string
        description: string
        images: {
          edges: Array<{
            node: { url: string; altText?: string }
          }>
        }
        variants: {
          edges: Array<{
            node: {
              price: {
                amount: string
                currencyCode: string
              }
            }
          }>
        }
        tags: string[]
      } | null
    }>(query, { handle })

    if (!data.product) {
      return null
    }

    const product = data.product
    const price = product.variants.edges[0]?.node.price

    return {
      id: product.id,
      handle: product.handle,
      title: product.title,
      description: product.description,
      images: product.images.edges.map((img) => ({
        url: img.node.url,
        alt: img.node.altText,
      })),
      weekendPrice: {
        amount: parseFloat(price.amount),
        currencyCode: 'EUR',
      },
      collectionHandles: [],
      tags: product.tags,
    }
  }

  async listConfiguratorOptions(): Promise<ConfiguratorOption[]> {
    // Configurator options are always from mock data
    return configOptionsData as ConfiguratorOption[]
  }

  async listLocationPresets(): Promise<LocationPreset[]> {
    // Location presets are always from mock data
    return locationsData as LocationPreset[]
  }
}
