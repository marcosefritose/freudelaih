import { NextRequest, NextResponse } from 'next/server'
import { RequestForm } from '@/lib/commerce/types'
import { getShopifyAdminClient } from '@/lib/shopify/admin'

// In-memory store for mock mode (only for development)
const mockRequests: RequestForm[] = []

export async function POST(request: NextRequest) {
  try {
    const body: RequestForm = await request.json()

    // Validate required fields
    if (!body.name || !body.email || !body.weekendDateISO || !body.cart || body.cart.length === 0) {
      return NextResponse.json(
        { error: 'Name, E-Mail, Datum und mindestens ein Artikel sind erforderlich.' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        { error: 'Bitte gib eine gültige E-Mail-Adresse ein.' },
        { status: 400 }
      )
    }

    // Check if Shopify Admin is enabled
    const shopifyAdmin = getShopifyAdminClient()

    if (shopifyAdmin) {
      try {
        const result = await shopifyAdmin.createDraftOrderFromRequest(body)

        return NextResponse.json({
          success: true,
          message: 'Deine Anfrage wurde erfolgreich übermittelt!',
          draftOrderId: result.draftOrderId,
          invoiceUrl: result.invoiceUrl,
        })
      } catch (shopifyError) {
        console.error('Shopify draft order error:', shopifyError)
        return NextResponse.json(
          { error: 'Anfrage konnte nicht erstellt werden. Bitte versuche es später erneut.' },
          { status: 500 }
        )
      }
    } else {
      // Mock mode - store in memory
      mockRequests.push(body)
      console.log('Mock request stored:', body)

      return NextResponse.json({
        success: true,
        message: 'Deine Anfrage wurde erfolgreich übermittelt!',
        mock: true,
      })
    }
  } catch (error) {
    console.error('Request submission error:', error)
    return NextResponse.json(
      { error: 'Ein Fehler ist aufgetreten. Bitte versuche es später erneut.' },
      { status: 500 }
    )
  }
}
