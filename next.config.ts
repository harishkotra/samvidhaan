import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/ant-web/[...path]": [
      "./node_modules/@desert-ant-labs/ant-web/builds/**/*",
    ],
  },
};

export default nextConfig;
