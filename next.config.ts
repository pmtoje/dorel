import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allows several product photos (up to 5 MB each) to be uploaded at once from the admin.
  experimental: { serverActions: { bodySizeLimit: "25mb" } },
};

export default nextConfig;
