-- Create preview_cache table for caching generated previews
CREATE TABLE IF NOT EXISTS preview_cache (
    hash TEXT PRIMARY KEY,
    preview_url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for cleanup of old cache entries
CREATE INDEX IF NOT EXISTS idx_preview_cache_created_at ON preview_cache(created_at);

-- Create preview_usage table for rate limiting
CREATE TABLE IF NOT EXISTS preview_usage (
    id BIGSERIAL PRIMARY KEY,
    session_id TEXT NOT NULL,
    ip_hash TEXT NOT NULL,
    day DATE NOT NULL,
    count INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(session_id, day)
);

-- Create indexes for efficient lookups
CREATE INDEX IF NOT EXISTS idx_preview_usage_session ON preview_usage(session_id, day);
CREATE INDEX IF NOT EXISTS idx_preview_usage_ip ON preview_usage(ip_hash, day);

-- Enable Row Level Security (RLS)
ALTER TABLE preview_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE preview_usage ENABLE ROW LEVEL SECURITY;

-- Create policies for service role access only
-- These tables should only be accessed by server-side code using service role key
CREATE POLICY "Service role can manage preview_cache" ON preview_cache
    FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage preview_usage" ON preview_usage
    FOR ALL
    USING (auth.role() = 'service_role');
