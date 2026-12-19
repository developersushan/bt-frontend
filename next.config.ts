import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  logging: {
    // Dev-only: Next.js prints every Server Function call with its arguments,
    // which would put passwords and transaction passwords in the terminal.
    serverFunctions: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.imagesai.org",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
