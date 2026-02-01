import { CommerceAdapter } from './adapter'
import { MockCommerceAdapter } from './mock'
import { ShopifyStorefrontAdapter } from './shopify-storefront'

export function getCommerceAdapter(): CommerceAdapter {
  const provider = process.env.COMMERCE_PROVIDER || 'mock'

  if (provider === 'shopify') {
    const domain = process.env.SHOPIFY_STORE_DOMAIN
    const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN

    if (!domain || !token) {
      console.warn('Shopify credentials missing, falling back to mock adapter')
      return new MockCommerceAdapter()
    }

    return new ShopifyStorefrontAdapter({
      domain,
      storefrontAccessToken: token,
    })
  }

  return new MockCommerceAdapter()
}
