import type { NextConfig } from "next";
import { headers } from "./src/config/headers";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return headers();
  },
};

export default config;
