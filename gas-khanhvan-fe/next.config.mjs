/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return ["/checkout", "/dat-hang-thanh-cong"].map(source => ({
      source, destination: "/gio-hang", permanent: false,
    }));
  },
  async rewrites() {
    return [
      {
        source: "/christmas/animation.json",
        destination: "https://lottie.host/6ad22bf1-b3db-43cb-af77-9a1637bf95cb/OyGCOquzMz.json",
      },
    ];
  },
  experimental: {
    scrollRestoration: false,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  // Ant Design + rc-* need transpile on modern Node (ESM extensionless imports)
  transpilePackages: [
    "antd",
    "@ant-design",
    "@ant-design/icons",
    "@ant-design/cssinjs",
    "rc-util",
    "rc-tree",
    "rc-table",
    "rc-pagination",
    "rc-picker",
    "rc-select",
    "rc-menu",
    "rc-dropdown",
    "rc-tooltip",
    "rc-trigger",
    "rc-input",
    "rc-input-number",
    "rc-checkbox",
    "rc-collapse",
    "rc-dialog",
    "rc-drawer",
    "rc-field-form",
    "rc-image",
    "rc-mentions",
    "rc-notification",
    "rc-progress",
    "rc-rate",
    "rc-resize-observer",
    "rc-segmented",
    "rc-slider",
    "rc-steps",
    "rc-switch",
    "rc-tabs",
    "rc-textarea",
    "rc-upload",
    "rc-virtual-list",
    "@rc-component/trigger",
    "@rc-component/portal",
    "@rc-component/color-picker",
    "@rc-component/mutate-observer",
    "@rc-component/qrcode",
    "@rc-component/tour",
  ],
  webpack: (config) => {
    // Node 22 ESM: resolve extensionless imports like "rc-util/es/warning" → warning.js
    config.resolve.extensionAlias = {
      ...config.resolve.extensionAlias,
      ".js": [".js", ".ts", ".tsx"],
      ".mjs": [".mjs", ".js"],
    };
    return config;
  },
};

export default nextConfig;
