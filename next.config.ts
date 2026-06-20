import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // better-sqlite3 is a native module — must be external, not bundled
  // sanitize-html and related HTML parsers can cause webpack runtime issues
  serverExternalPackages: ["better-sqlite3", "sanitize-html"],

  // Exclude the SQLite database and WAL files from the file watcher.
  // Without this, WAL-mode writes on every DB read trigger recompilation,
  // which invalidates caches and causes an infinite refresh loop on slug pages.
  webpack: (config) => {
    config.watchOptions = {
      ...config.watchOptions,
      ignored: [
        ...(Array.isArray(config.watchOptions?.ignored) ? config.watchOptions.ignored : []),
        "**/data/*.db",
        "**/data/*.db-wal",
        "**/data/*.db-shm",
      ],
    };
    return config;
  },
};

export default nextConfig;
