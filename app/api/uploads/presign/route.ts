import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseClient } from '@/lib/supabase/client'

export async function POST(request: NextRequest) {
  try {
    const { filename, contentType } = await request.json()

    if (!filename || !contentType) {
      return NextResponse.json({ error: 'Filename and contentType are required' }, { status: 400 })
    }

    // Validate content type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(contentType)) {
      return NextResponse.json(
        { error: 'Invalid content type. Only JPEG, PNG, and WebP are allowed.' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseClient()

    // Generate unique path
    const timestamp = Date.now()
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
    const path = `locations/${timestamp}-${sanitizedFilename}`

    // Create signed upload URL
    const { data, error } = await supabase.storage.from('user-uploads').createSignedUploadUrl(path)

    if (error) {
      console.error('Supabase upload URL error:', error)
      return NextResponse.json({ error: 'Could not create upload URL' }, { status: 500 })
    }

    return NextResponse.json({
      uploadUrl: data.signedUrl,
      path: path,
    })
  } catch (error) {
    console.error('Presign error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
