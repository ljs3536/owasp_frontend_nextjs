/** @type {import('next').NextConfig} */
const backendUrl =
  process.env.SECURITYSCANNER_BACKEND_URL ||
  'http://127.0.0.1:8010'

const distDir = process.env.NODE_ENV === 'development' ? '.next-dev' : '.next'
const allowedDevOrigins = (
  process.env.NEXT_ALLOWED_DEV_ORIGINS || '192.168.1.11'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

const nextConfig = {
  reactStrictMode: true,
  distDir,
  allowedDevOrigins,
  // Increase server action body size for archive uploads.
  experimental: {
    serverActions: {
      bodySizeLimit: '100mb',
    },
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: '/health',
        destination: `${backendUrl}/health`,
      },
      {
        source: '/docs',
        destination: `${backendUrl}/docs`,
      },
      {
        source: '/openapi.json',
        destination: `${backendUrl}/openapi.json`,
      },
    ]
  },
}

module.exports = nextConfig
