/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The dev-mode indicator badge defaults to bottom-left, same corner as
  // our own fixed "Live render" caption -- move it out of the way so they
  // don't collide. Dev-only; never appears in a production build.
  devIndicators: {
    position: "bottom-right",
  },
};

module.exports = nextConfig;
