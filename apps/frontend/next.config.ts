import path from "node:path"
import { fileURLToPath } from "node:url"
import type { NextConfig } from "next"

const appRoot = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  // Pin the root to this app so it builds the same standalone or inside the monorepo.
  turbopack: { root: appRoot },
  outputFileTracingRoot: appRoot,
}

export default nextConfig
