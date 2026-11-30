import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets `next dev` serve the VPS IP. Production should use `npm run build && npm start`.
  allowedDevOrigins: ["147.93.98.88"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
