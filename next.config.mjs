/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ctfrqwehpvpldtiojedb.supabase.co',
        // ลบบรรทัด port ออกไปเลย ห้ามใส่ port: "" เด็ดขาด
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default nextConfig;