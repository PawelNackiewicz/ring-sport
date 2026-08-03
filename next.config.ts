import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No `images.remotePatterns`: every product image is a local SVG under
  // `public/products/`, so the app renders without any outbound request.
  // `next/image` skips optimization for `.svg` sources automatically.
};

export default nextConfig;
