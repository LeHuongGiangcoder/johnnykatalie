import type { NextConfig } from "next";

import { EDIT_ORIGIN } from "./lib/edit-origin";

const nextConfig: NextConfig = {
  // Ảnh khách là file tĩnh trong public/, không qua loader ngoài.
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Chỉ trang chỉnh sửa được nhúng khung xem trước.
  headers: async () => [
    {
      source: "/preview",
      headers: [{ key: "Content-Security-Policy", value: `frame-ancestors ${EDIT_ORIGIN}` }],
    },
  ],
};

export default nextConfig;
