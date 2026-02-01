# FreudeLeih Storefront

A custom headless storefront for FreudeLeih, an event rental business. Built with Next.js 14, TypeScript, Tailwind CSS, and Bun.

## Features

- 🛒 **Product Browsing**: Browse collections and products with a clean, premium design
- 🎨 **Table Decoration Configurator**: AI-powered configurator to visualize table decor in your venue
- 📋 **Request System**: Collect rental requests with customer details
- 🔄 **Commerce Adapter**: Supports mock data or Shopify Storefront API
- 📦 **Shopify Integration**: Create draft orders in Shopify for approval workflow
- 🖼️ **AI Preview Generation**: Generate realistic previews using OpenRouter
- ⚡ **Rate Limiting**: Protect preview generation with session and IP limits

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Runtime**: Bun
- **State Management**: Zustand
- **Storage**: Supabase Storage
- **AI**: OpenRouter
- **E-commerce**: Shopify (optional)
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) installed
- Node.js 18+ (for compatibility)
- Supabase account (for storage and rate limiting)
- OpenRouter account (for AI preview generation)
- Shopify store (optional, for production)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/your-repo/freudelaih-storefront.git
cd freudelaih-storefront
```

2. Install dependencies:

```bash
bun install
```

3. Copy environment variables:

```bash
cp .env.example .env.local
```

4. Configure your environment variables (see Environment Variables section below)

5. Run the development server:

```bash
bun dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Create a `.env.local` file with the following variables:

### Commerce Provider

```env
# Options: mock | shopify
COMMERCE_PROVIDER=mock
```

### Shopify (if using Shopify provider)

```env
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_storefront_access_token

# For draft order creation
SHOPIFY_ADMIN_ENABLED=false
SHOPIFY_ADMIN_ACCESS_TOKEN=your_admin_access_token
SHOPIFY_API_VERSION=2024-01
```

### Supabase

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### OpenRouter

```env
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=openai/gpt-4-vision-preview
```

### App Config

```env
NEXT_PUBLIC_SITE_NAME=FreudeLeih
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Supabase Setup

### Database Tables

Run the SQL migrations in `supabase/migrations/`:

1. `001_create_preview_tables.sql` - Creates preview cache and usage tables

### Storage Buckets

Create the following storage buckets in Supabase:

1. **user-uploads** (Private)
   - For user-uploaded location images
   - Max file size: 8MB
   - Allowed types: image/jpeg, image/png, image/webp

2. **generated-previews** (Public)
   - For AI-generated preview images
   - Max file size: 10MB
   - Allowed types: image/jpeg, image/png, image/webp

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── preview/       # Preview generation endpoint
│   │   ├── request/       # Request submission endpoint
│   │   └── uploads/       # Upload presign endpoint
│   ├── anfrage/           # Request/cart pages
│   ├── deko-konfigurator/ # Configurator page
│   ├── produkt/           # Product detail pages
│   └── sortiment/         # Collection pages
├── components/            # React components
├── lib/                   # Business logic
│   ├── cart/             # Cart state management
│   ├── commerce/         # Commerce adapters
│   ├── imagegen/         # AI image generation
│   ├── shopify/          # Shopify Admin client
│   └── supabase/         # Supabase client
├── mock-data/            # JSON mock data
├── public/               # Static assets
└── supabase/             # Database migrations
```

## Commerce Adapters

The project uses an adapter pattern for commerce data:

### Mock Adapter (Default)

- Reads data from `mock-data/*.json`
- Perfect for development and testing
- No external dependencies

### Shopify Adapter

- Connects to Shopify Storefront API
- Enable with `COMMERCE_PROVIDER=shopify`
- Requires Shopify credentials

## Configurator Flow

1. **Select Vase & Flowers** - Choose from 3 options
2. **Select Napkins** - Choose from 3 options
3. **Select Candleholders** - Choose from 3 options
4. **Choose Location** - Select a preset or upload your own
5. **Generate Preview** - AI creates a realistic visualization
6. **Add to Cart** - Add the configured set to your request

## Rate Limiting

Preview generation is rate-limited to prevent abuse:

- **5 previews per session per day**
- **20 previews per IP per day**

Limits reset at midnight (UTC).

## API Routes

### POST /api/uploads/presign

Creates a signed upload URL for location images.

### POST /api/preview

Generates AI preview with rate limiting and caching.

### POST /api/request

Submits the rental request. Creates Shopify draft order if enabled.

## Deployment

### Vercel

1. Push to GitHub
2. Connect to Vercel
3. Add environment variables
4. Deploy

The `vercel.json` file configures extended timeout for the preview API route.

## Development Commands

```bash
# Start development server
bun dev

# Build for production
bun run build

# Start production server
bun start

# Lint code
bun run lint

# Format code
bun run format
```

## Adding Placeholder Images

For development, create placeholder images in:

- `/public/mock/hero-image.jpg`
- `/public/mock/placeholder.jpg`
- `/public/mock/collections/*.jpg`
- `/public/mock/products/*.jpg`
- `/public/mock/config/*.jpg`
- `/public/mock/locations/*.jpg`

Or use external placeholder services like [Unsplash](https://unsplash.com).

## License

Private - All rights reserved.
