import type { NextConfig } from "next";

// GitHub Pages phục vụ trang dự án tại https://<user>.github.io/<repo>/
// nên mọi đường dẫn cần tiền tố "/<repo>". Workflow deploy tự truyền giá trị này;
// chạy ở máy hoặc dùng repo <user>.github.io thì để trống.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  // Cố định thư mục gốc, để tệp package-lock.json nằm ở thư mục cha không ảnh hưởng tới build
  turbopack: { root: process.cwd() },
};

export default nextConfig;
