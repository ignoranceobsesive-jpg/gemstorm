import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: [
    ".space-z.ai",
    ".z.ai",
    "localhost",
    "space-z.ai",
    "z.ai",
    "preview-chat-aedbe910-eaa2-41a9-ac1f-58da4d92303e.space-z.ai",
  ],
};

export default nextConfig;
