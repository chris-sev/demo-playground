import type { NextConfig } from "next";
import { withEve } from "eve/next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/", has: [{ type: "query", key: "topic" }], destination: "/resources", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/**",
      },
    ],
  },
};

export default process.env.VERCEL ? withEve(nextConfig) : nextConfig;
