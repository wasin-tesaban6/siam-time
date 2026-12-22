import type { NextConfig } from "next";

const development = process.env.NODE_ENV === "development";

// หน้าเว็บเป็นแบบ static จึงใช้ nonce ไม่ได้ Next.js ต้องการ 'unsafe-inline' สำหรับสคริปต์เริ่มต้น
// 'wasm-unsafe-eval' ใช้คลายไฟล์โมเดล 3 มิติ (meshopt)
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${development ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://thumb.wikimedia.org",
  "font-src 'self'",
  `connect-src 'self' blob: data:${development ? " ws:" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// ชื่อไฟล์คงเดิมเมื่อแก้โมเดล จึงให้เบราว์เซอร์ใช้ของเก่าไปก่อนแล้วตรวจรุ่นใหม่เบื้องหลัง
const assetCache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/models/:path*", headers: assetCache },
      { source: "/geo/:path*", headers: assetCache },
      { source: "/maplibre/:path*", headers: assetCache },
    ];
  },
};

export default nextConfig;
