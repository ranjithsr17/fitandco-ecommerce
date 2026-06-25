/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "encrypted-tbn1.gstatic.com",
      },
      {
        protocol: "https",
        hostname: "prod-img.thesouledstore.com",
      },
    ],
  },

  async redirects() {
    return [
      {
        source: "/",
        destination: "/men",
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;