import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "tudublin11.b-cdn.net",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/i6tl2gbd/image/upload/**",
      },
    ],
  },

  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        "fuzzy-funicular-9656x5v6g397qr-3000.app.github.dev",
        "*.app.github.dev",
      ],
    },
  },
};

export default nextConfig;