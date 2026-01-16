/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
    NEXT_PUBLIC_EVENT_NAME: 'Carnaval Open Bar Pato Branco 2026',
    NEXT_PUBLIC_EVENT_DATE: '2026-02-14T22:00:00',
    NEXT_PUBLIC_EVENT_LOCATION: 'Chácara Vista Alegre - Pato Branco/PR',
  },
  images: {
    domains: ['localhost', 'your-domain.com'],
  },
}

module.exports = nextConfig
