import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  redirects: async () => [{ source: "/founders", destination: "/pricing/", permanent: false }],
};

export default nextConfig;
