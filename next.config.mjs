/** @type {import('next').NextConfig} */
const nextConfig = {
  // SQLite driver is a native module — keep it out of the bundle.
  serverExternalPackages: ["better-sqlite3"],
  // Ship the catalogue database with every server function.
  outputFileTracingIncludes: { "/**": ["./data/decibel.db"] },
  async redirects() {
    return [{ source: "/demo", destination: "/enquire", permanent: true }];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};
export default nextConfig;
