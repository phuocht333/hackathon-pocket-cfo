import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Rewrite API calls to backend
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:8000/api/v1/:path*",
      },
    ];
  },
};

export default nextConfig;
