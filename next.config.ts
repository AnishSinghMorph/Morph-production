import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  poweredByHeader: false,

  // Everything under public/assets is content-stable (fonts, videos, icons) and
  // referenced by fixed paths, so it can be cached hard. Note this only applies
  // when the app is served by Next itself - a static export would need the
  // equivalent rules on the host instead.
  async headers() {
    return [
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
