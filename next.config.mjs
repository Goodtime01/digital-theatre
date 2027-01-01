/** @type {import('next').NextConfig} */
const isCap = process.env.BUILD_TARGET === "capacitor";

const nextConfig = {
  ...(isCap ? { output: "export" } : {}),
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};
export default nextConfig;