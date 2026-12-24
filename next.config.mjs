// next.config.mjs
const repo = process.env.NEXT_PUBLIC_REPO_NAME || ""; // เช่น "solutions-taitamd-shop-website"
const isProd = process.env.NODE_ENV === "production";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // แยก build cache ของ AI session ออกจากของ human — next dev ตัวที่สองใน dir เดียวกัน
  // จะ refuse แม้คนละ port เพราะ lock อยู่ใน distDir และสอง process ที่แชร์ .next ทำ cache พัง
  // ไม่ตั้ง env = ".next" เหมือนเดิมทุกประการ (production build ไม่ได้รับผลกระทบ)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  trailingSlash: true,
  basePath: isProd && repo ? `/${repo}` : "",
  assetPrefix: isProd && repo ? `/${repo}/` : "",
  images: { unoptimized: true },
  // webpack gives a script file two minutes, then reports it as failed and React replaces the page with an error. A page
  // that is missing a startup file stays as it is instead (lib/keep-page.ts), so: no limit (the longest a timer takes).
  webpack(config, { isServer }) {
    if (!isServer) config.output.chunkLoadTimeout = 2 ** 31 - 1;
    return config;
  },
};

export default nextConfig;
