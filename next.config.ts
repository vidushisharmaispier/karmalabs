import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "*.ngrok.io",
    "*.ngrok.app",
  ],

  
  // Proflo is a separate app on its own server. karmalabs.cc/proflo sends visitors there.
  async redirects() {
    return [
      { source: "/proflo", destination: "https://proflo.karmalabs.cc/auth", permanent: false },
      { source: "/proflo/:path*", destination: "https://proflo.karmalabs.cc/:path*", permanent: false },
    ];
  },
};

export default nextConfig;