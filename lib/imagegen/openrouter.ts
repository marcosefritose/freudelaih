interface GeneratePreviewParams {
  locationImageUrl: string
  optionImageUrls: string[]
  promptText: string
}

interface GeneratePreviewResult {
  imageBase64: string
  mimeType: string
}

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'google/gemini-3-pro-image-preview'

export async function generatePreview(
  params: GeneratePreviewParams
): Promise<GeneratePreviewResult> {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key is not configured')
  }

  const { locationImageUrl, optionImageUrls, promptText } = params

  // Construct the prompt for image generation (without embedding image URLs in text)
  const fullPrompt = `
You are a professional event decorator creating a photorealistic preview of table decoration.

Task: Generate a single photorealistic image showing the following decor items arranged naturally on a table in the given venue.

Venue context:
- Preserve the original venue's perspective, lighting, and ambiance
- Do not change the layout or architecture of the space
- Focus only on adding the decor to the table surface

Decor to place on the table:
${promptText}

Requirements:
- Photorealistic style matching the venue's lighting
- Natural placement of decor items on the table
- Maintain consistency with the venue atmosphere
- Output: Single composite image showing the complete table setup
- Ensure all decor items are clearly visible and well-arranged

The images provided show:
1. First image: The venue/location where decorations should be placed
2. Following images: The decor items to arrange on the table
`.trim()

  try {
    // OpenRouter image generation API requires modalities parameter
    // https://openrouter.ai/docs/features/multimodal/image-generation
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'https://freudelaih.vercel.app',
        'X-Title': 'FreudeLeih Configurator',
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: fullPrompt },
              { type: 'image_url', image_url: { url: locationImageUrl } },
              ...optionImageUrls.map((url) => ({
                type: 'image_url',
                image_url: { url },
              })),
            ],
          },
        ],
        // Required: Enable image generation modality
        modalities: ['image', 'text'],
        // Optional: Configure image output
        image_config: {
          aspect_ratio: '16:9',
        },
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`OpenRouter API error: ${response.statusText} - ${errorText}`)
    }

    const data = await response.json()

    // Log the response structure for debugging
    console.log('OpenRouter response:', JSON.stringify(data, null, 2))

    // Extract generated image from response
    // OpenRouter returns images in message.images[] array
    // Format: { type: "image_url", image_url: { url: "data:image/png;base64,..." } }
    const message = data.choices?.[0]?.message

    // Handle different response formats
    let imageBase64: string | null = null
    let mimeType = 'image/png'

    // Check for images array (OpenRouter normalized format)
    if (message?.images && Array.isArray(message.images) && message.images.length > 0) {
      const image = message.images[0]
      const url = image.image_url?.url
      if (url && url.startsWith('data:')) {
        const match = url.match(/^data:([^;]+);base64,(.+)$/)
        if (match) {
          mimeType = match[1]
          imageBase64 = match[2]
        }
      }
    }

    // Fallback: Check content array for image parts
    if (!imageBase64 && Array.isArray(message?.content)) {
      for (const part of message.content) {
        // Format: { type: "image_url", image_url: { url: "data:..." } }
        if (part.type === 'image_url' && part.image_url?.url) {
          const url = part.image_url.url
          if (url.startsWith('data:')) {
            const match = url.match(/^data:([^;]+);base64,(.+)$/)
            if (match) {
              mimeType = match[1]
              imageBase64 = match[2]
              break
            }
          }
        }
        // Alternative Gemini format: { type: "image", image: { data: "..." } }
        if (part.type === 'image' && part.image?.data) {
          imageBase64 = part.image.data
          mimeType = part.image.mime_type || 'image/jpeg'
          break
        }
        // Inline data format
        if (part.inline_data?.data) {
          imageBase64 = part.inline_data.data
          mimeType = part.inline_data.mime_type || 'image/png'
          break
        }
      }
    }

    // Fallback: Check if content is a data URL string
    if (!imageBase64 && typeof message?.content === 'string') {
      if (message.content.startsWith('data:')) {
        const match = message.content.match(/^data:([^;]+);base64,(.+)$/)
        if (match) {
          mimeType = match[1]
          imageBase64 = match[2]
        }
      }
    }

    if (!imageBase64) {
      console.error(
        'Could not extract image from response. Full response:',
        JSON.stringify(data, null, 2)
      )
      throw new Error('No image generated in response')
    }

    return {
      imageBase64,
      mimeType,
    }
  } catch (error) {
    console.error('Preview generation error:', error)
    throw error
  }
}
