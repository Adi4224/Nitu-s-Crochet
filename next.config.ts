import path from "node:path";
import type { NextConfig } from "next";

/*
  next/image only optimises images from hosts we explicitly allow.
  We allow exactly one: the public product-images bucket of OUR Supabase
  project (read from the env var, so moving to Nitu's own project later
  needs no code change).
*/
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl) : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: ["192.168.1.5"],
  images: {
    remotePatterns: supabaseHost
      ? [
          {
            protocol: supabaseHost.protocol.replace(":", "") as "http" | "https",
            hostname: supabaseHost.hostname,
            port: supabaseHost.port,
            pathname: "/storage/v1/object/public/product-images/**",
          },
        ]
      : [],
  },
  turbopack: {
    // Pin the project root to THIS folder, so stray files elsewhere
    // (e.g. a package-lock.json on the Desktop) can't confuse the build.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
