// EN: Next.js configuration.
// VI: Cấu hình Next.js.
import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // EN: The browser only talks to the website's own domain, so the login cookie needs no CORS
  // setup.
  // Trình duyệt chỉ gọi cùng tên miền với website, nên cookie đăng nhập không cần CORS.
  rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },
};

export default nextConfig;
