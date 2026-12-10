import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
};

export default nextConfig;
