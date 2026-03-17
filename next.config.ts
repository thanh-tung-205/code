// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   eslint: {
//     ignoreDuringBuilds: true, // ⚠️ Bỏ qua lỗi ESLint khi build
//   },
//   images: {
//     domains: [
//       "res.cloudinary.com",   
//       "via.placeholder.com"     
//     ],
//   },
// };

// export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    optimizeCss: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dsuwxxq7f/**",   // cloud name của bạn
      },
      {
        protocol: "https",
        hostname: "via.placeholder.com",
      },
      // nếu đôi khi tải ảnh http cho placeholder:
      // { protocol: "http", hostname: "via.placeholder.com" },
    ],
  },
};

export default nextConfig;
