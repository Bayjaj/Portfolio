import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Verification builds set NEXT_DIST_DIR=.next-check so they never overwrite the
  // .next folder a running `npm run dev` depends on.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
