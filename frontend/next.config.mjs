const rawApiUrl = process.env.NEXT_PUBLIC_PCC_API_URL || "http://localhost:4000/api/v1"

function buildRemotePatterns() {
  const patterns = []
  try {
    const apiOrigin = new URL(rawApiUrl)
    patterns.push({
      protocol: apiOrigin.protocol.replace(":", ""),
      hostname: apiOrigin.hostname,
      port: apiOrigin.port || "",
      pathname: "/**",
    })
  } catch {
    // Skip invalid URL during dry builds
  }
  return patterns
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // جلوگیری از خطای loopback در بهینه‌ساز تصویر Next.js وقتی کانتینر فرانت و بک‌اند جدا هستند
    unoptimized: true,
    remotePatterns: buildRemotePatterns(),
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
}

export default nextConfig
