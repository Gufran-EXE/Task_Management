/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  // Allow builds even if there are ESLint warnings
  eslint: { ignoreDuringBuilds: true },
  // Allow builds with TS errors in edge cases
  typescript: { ignoreBuildErrors: false },
}

module.exports = nextConfig
