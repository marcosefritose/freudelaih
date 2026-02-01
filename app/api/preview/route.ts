import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import crypto from 'crypto'
import { getSupabaseClient } from '@/lib/supabase/client'
import { generatePreview } from '@/lib/imagegen/openrouter'
import { getCommerceAdapter } from '@/lib/commerce'

const SESSION_LIMIT_PER_DAY = 5
const IP_LIMIT_PER_DAY = 20
const PROMPT_VERSION = 'v1'

interface PreviewRequest {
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
}

async function getSessionId(cookieStore: Awaited<ReturnType<typeof cookies>>): Promise<string> {
  const sessionCookie = cookieStore.get('fl_session')
  if (sessionCookie) {
    return sessionCookie.value
  }
  return crypto.randomUUID()
}

function hashIP(ip: string): string {
  return crypto
    .createHash('sha256')
    .update(ip + 'freudelaih_salt')
    .digest('hex')
}

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  return request.headers.get('x-real-ip') || '127.0.0.1'
}

export async function POST(request: NextRequest) {
  try {
    const body: PreviewRequest = await request.json()
    const { selections, location } = body

    // Validate required fields
    if (
      !selections?.vaseOptionId ||
      !selections?.napkinOptionId ||
      !selections?.candleholderOptionId
    ) {
      return NextResponse.json({ error: 'Alle Optionen müssen ausgewählt sein.' }, { status: 400 })
    }

    if (
      !location ||
      (location.type === 'preset' && !location.presetId) ||
      (location.type === 'upload' && !location.uploadPath)
    ) {
      return NextResponse.json({ error: 'Location muss ausgewählt sein.' }, { status: 400 })
    }

    const cookieStore = await cookies()
    const sessionId = await getSessionId(cookieStore)
    const clientIP = getClientIP(request)
    const ipHash = hashIP(clientIP)
    const today = new Date().toISOString().split('T')[0]

    const supabase = getSupabaseClient()

    // Check rate limits
    // Session limit
    const { data: sessionUsage, error: sessionError } = await supabase
      .from('preview_usage')
      .select('count')
      .eq('session_id', sessionId)
      .eq('day', today)
      .single()

    const sessionCount = sessionUsage?.count || 0

    if (sessionCount >= SESSION_LIMIT_PER_DAY) {
      return NextResponse.json(
        {
          message:
            'Du hast das Tageslimit für Vorschauen erreicht (5/Tag). Versuche es morgen wieder!',
        },
        { status: 429 }
      )
    }

    // IP limit
    const { data: ipUsage } = await supabase
      .from('preview_usage')
      .select('count')
      .eq('ip_hash', ipHash)
      .eq('day', today)

    const ipCount = ipUsage?.reduce((sum, row) => sum + (row.count || 0), 0) || 0

    if (ipCount >= IP_LIMIT_PER_DAY) {
      return NextResponse.json(
        {
          message: 'Das Tageslimit für deine Verbindung wurde erreicht. Versuche es morgen wieder!',
        },
        { status: 429 }
      )
    }

    // Compute cache hash
    const cacheKey = [
      selections.vaseOptionId,
      selections.napkinOptionId,
      selections.candleholderOptionId,
      location.type,
      location.presetId || location.uploadPath,
      PROMPT_VERSION,
    ].join('::')
    const cacheHash = crypto.createHash('sha256').update(cacheKey).digest('hex')

    // Check cache
    const { data: cached } = await supabase
      .from('preview_cache')
      .select('preview_url')
      .eq('hash', cacheHash)
      .single()

    if (cached?.preview_url) {
      // Increment usage even for cached
      await incrementUsage(supabase, sessionId, ipHash, today)

      const response = NextResponse.json({ previewUrl: cached.preview_url })
      response.cookies.set('fl_session', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 365, // 1 year
      })
      return response
    }

    // Get option and location data
    const adapter = getCommerceAdapter()
    const [options, locations] = await Promise.all([
      adapter.listConfiguratorOptions(),
      adapter.listLocationPresets(),
    ])

    const vaseOption = options.find((o) => o.id === selections.vaseOptionId)
    const napkinOption = options.find((o) => o.id === selections.napkinOptionId)
    const candleOption = options.find((o) => o.id === selections.candleholderOptionId)

    if (!vaseOption || !napkinOption || !candleOption) {
      return NextResponse.json({ error: 'Ungültige Option ausgewählt.' }, { status: 400 })
    }

    // Resolve location image URL
    let locationImageUrl: string
    if (location.type === 'preset') {
      const preset = locations.find((l) => l.id === location.presetId)
      if (!preset) {
        return NextResponse.json({ error: 'Ungültige Location ausgewählt.' }, { status: 400 })
      }
      locationImageUrl = await getImageAsDataUrl(preset.image.url)
    } else {
      // Get URL from Supabase storage
      const { data: signedData } = await supabase.storage
        .from('user-uploads')
        .createSignedUrl(location.uploadPath!, 3600)

      if (!signedData?.signedUrl) {
        return NextResponse.json(
          { error: 'Hochgeladenes Bild konnte nicht gefunden werden.' },
          { status: 400 }
        )
      }
      locationImageUrl = signedData.signedUrl
    }

    // Build prompt text
    const promptText = `
Decor elements to place naturally on the table:
1. ${vaseOption.promptHint}
2. ${napkinOption.promptHint}
3. ${candleOption.promptHint}
`.trim()

    // Generate preview
    const optionImageUrls = await Promise.all([
      getImageAsDataUrl(vaseOption.image.url),
      getImageAsDataUrl(napkinOption.image.url),
      getImageAsDataUrl(candleOption.image.url),
    ])

    const { imageBase64, mimeType } = await generatePreview({
      locationImageUrl,
      optionImageUrls,
      promptText,
    })

    // Upload generated preview to Supabase
    const previewPath = `previews/${cacheHash}.${mimeType.split('/')[1] || 'png'}`
    const imageBuffer = Buffer.from(imageBase64, 'base64')

    const { error: uploadError } = await supabase.storage
      .from('generated-previews')
      .upload(previewPath, imageBuffer, {
        contentType: mimeType,
        upsert: true,
      })

    if (uploadError) {
      console.error('Preview upload error:', uploadError)
      return NextResponse.json(
        { error: 'Vorschau konnte nicht gespeichert werden.' },
        { status: 500 }
      )
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('generated-previews')
      .getPublicUrl(previewPath)

    const previewUrl = publicUrlData.publicUrl

    // Save to cache
    await supabase.from('preview_cache').upsert({ hash: cacheHash, preview_url: previewUrl })

    // Increment usage
    await incrementUsage(supabase, sessionId, ipHash, today)

    const response = NextResponse.json({ previewUrl })
    response.cookies.set('fl_session', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
    })
    return response
  } catch (error) {
    console.error('Preview generation error:', error)
    return NextResponse.json(
      { error: 'Vorschau konnte nicht erstellt werden. Bitte versuche es später erneut.' },
      { status: 500 }
    )
  }
}

async function incrementUsage(
  supabase: ReturnType<typeof getSupabaseClient>,
  sessionId: string,
  ipHash: string,
  day: string
) {
  // Try to update existing record
  const { data, error } = await supabase
    .from('preview_usage')
    .select('id, count')
    .eq('session_id', sessionId)
    .eq('day', day)
    .single()

  if (data) {
    await supabase
      .from('preview_usage')
      .update({ count: data.count + 1 })
      .eq('id', data.id)
  } else {
    await supabase
      .from('preview_usage')
      .insert({ session_id: sessionId, ip_hash: ipHash, day, count: 1 })
  }
}

function getAbsoluteUrl(url: string): string {
  if (url.startsWith('http')) {
    return url
  }
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  return `${baseUrl}${url}`
}

async function getImageAsDataUrl(url: string): Promise<string> {
  // If already a data URL or external URL (not localhost), return as-is
  if (url.startsWith('data:')) {
    return url
  }

  const absoluteUrl = getAbsoluteUrl(url)

  // For localhost URLs in development, read the file directly and convert to base64
  if (absoluteUrl.includes('localhost') || absoluteUrl.includes('127.0.0.1')) {
    const fs = await import('fs/promises')
    const path = await import('path')

    // Extract the path from the URL (e.g., /mock/location_1.jpg -> public/mock/location_1.jpg)
    const urlPath = new URL(absoluteUrl).pathname
    const filePath = path.join(process.cwd(), 'public', urlPath)

    try {
      const fileBuffer = await fs.readFile(filePath)
      const base64 = fileBuffer.toString('base64')

      // Determine MIME type from extension
      const ext = path.extname(filePath).toLowerCase()
      const mimeTypes: Record<string, string> = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
      }
      const mimeType = mimeTypes[ext] || 'image/jpeg'

      return `data:${mimeType};base64,${base64}`
    } catch (error) {
      console.error(`Failed to read local file: ${filePath}`, error)
      throw new Error(`Cannot read local image file: ${urlPath}`)
    }
  }

  // For external URLs, return as-is (they're already accessible)
  return absoluteUrl
}
