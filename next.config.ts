import { type NextConfig } from "next";

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },

  // Photos get shrunk in the browser first, so they fit in this
  experimental: {
    agentUpgrade: false,
    serverActions: { bodySizeLimit: "4.4mb" },
  },

  headers: async () => [{ source: "/(.*)", headers: SECURITY_HEADERS }],

  redirects: async () => [
    { source: "/admin/users", destination: "/admin", permanent: true },
  ],
};

export default config;
