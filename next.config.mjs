/** @type {import('next').NextConfig} */

const nextConfig = {
   output: 'standalone',
   typescript: {
      ignoreBuildErrors: true,
   },

   images: {
      unoptimized: true,
   },

   async rewrites() {
      return [
         {
            source: '/api/:path*',
            destination: `${process.env.NEXT_PUBLIC_API_BACK_URL}/api/:path*`,
         },
      ];
   },
};

export default nextConfig;
