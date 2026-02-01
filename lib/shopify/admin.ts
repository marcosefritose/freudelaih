import { RequestForm } from '@/lib/commerce/types'

const SHOPIFY_API_VERSION = process.env.SHOPIFY_API_VERSION || '2024-01'

interface ShopifyAdminConfig {
  domain: string
  adminAccessToken: string
}

export class ShopifyAdminClient {
  private config: ShopifyAdminConfig

  constructor(config: ShopifyAdminConfig) {
    this.config = config
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `https://${this.config.domain}/admin/api/${SHOPIFY_API_VERSION}${endpoint}`

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': this.config.adminAccessToken,
        ...options.headers,
      },
    })

    if (!response.ok) {
      const text = await response.text()
      throw new Error(`Shopify Admin API error: ${response.statusText} - ${text}`)
    }

    return response.json()
  }

  async createDraftOrderFromRequest(
    request: RequestForm
  ): Promise<{ draftOrderId: string; invoiceUrl?: string }> {
    const lineItems: any[] = []

    // Process cart items
    for (const line of request.cart) {
      if (line.type === 'configured_set') {
        // Add configured set as a custom line item
        lineItems.push({
          title: 'Tischdeko Set (konfiguriert)',
          price: '89.00', // Default price for configured set
          quantity: 1,
          custom: true,
        })
      } else if (line.type === 'product') {
        // For real products, we'd fetch variant ID from Shopify
        // For now, add as custom line item with handle as title
        lineItems.push({
          title: line.productHandle,
          quantity: line.quantity,
          custom: true,
        })
      }
    }

    // Build custom attributes for configurator details
    const customAttributes: any[] = [{ key: 'event_weekend', value: request.weekendDateISO }]

    if (request.notes) {
      customAttributes.push({ key: 'customer_notes', value: request.notes })
    }

    // Add configurator details
    const configuredSet = request.cart.find((line) => line.type === 'configured_set')
    if (configuredSet && configuredSet.type === 'configured_set') {
      customAttributes.push({
        key: 'vase_option',
        value: configuredSet.selections.vaseOptionId,
      })
      customAttributes.push({
        key: 'napkin_option',
        value: configuredSet.selections.napkinOptionId,
      })
      customAttributes.push({
        key: 'candleholder_option',
        value: configuredSet.selections.candleholderOptionId,
      })

      if (configuredSet.previewUrl) {
        customAttributes.push({
          key: 'preview_url',
          value: configuredSet.previewUrl,
        })
      }

      if (configuredSet.location.type === 'preset') {
        customAttributes.push({
          key: 'location_preset',
          value: configuredSet.location.presetId || '',
        })
      } else if (configuredSet.location.uploadPath) {
        customAttributes.push({
          key: 'location_upload',
          value: configuredSet.location.uploadPath,
        })
      }
    }

    const draftOrder = {
      draft_order: {
        line_items: lineItems,
        customer: {
          email: request.email,
          first_name: request.name,
          phone: request.phone,
        },
        note_attributes: customAttributes,
        note: `Event-Anfrage für Wochenende ${request.weekendDateISO}${request.notes ? `\n\nKundennachricht: ${request.notes}` : ''}`,
        tags: 'event-rental, pending-approval',
      },
    }

    const result = await this.request('/draft_orders.json', {
      method: 'POST',
      body: JSON.stringify(draftOrder),
    })

    return {
      draftOrderId: result.draft_order.id,
      invoiceUrl: result.draft_order.invoice_url,
    }
  }
}

export function getShopifyAdminClient(): ShopifyAdminClient | null {
  const enabled = process.env.SHOPIFY_ADMIN_ENABLED === 'true'

  if (!enabled) {
    return null
  }

  const domain = process.env.SHOPIFY_STORE_DOMAIN
  const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN

  if (!domain || !token) {
    console.warn('Shopify Admin credentials missing')
    return null
  }

  return new ShopifyAdminClient({
    domain,
    adminAccessToken: token,
  })
}
