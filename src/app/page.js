"use client";

import Navbar from "@/components/Navbar";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

/* รูปพื้นหลัง (อยู่ใน public/images) */
const heroImages = [
  "/images/B-Sci-scaled.jpg",
  "/images/mark.jpg",
  "/images/samo.jpg",
];

export default function Home() {
  const [index, setIndex] = useState(0);

  // เปลี่ยนรูปทุก 5 วินาที
  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen font-sans text-slate-900">
      <Navbar />

      {/* ================= HERO ================= */}
      <section className="relative h-screen flex items-center justify-center text-white overflow-hidden">
        {/* Background Slider */}
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${heroImages[index]})`,
            }}
          />
        </AnimatePresence>

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/40 z-10" />

        {/* Hero Content */}
        <div className="relative z-20 text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-yellow-400 text-6xl md:text-9xl font-black mb-6">
              ยินดีต้อนรับ
            </h1>

            <p className="text-yellow-300 text-2xl md:text-3xl mb-14 opacity-90">
              ดูโปรเจคต์ที่คุณสนใจได้เลย!
            </p>

           <Link href="/project" className="inline-block bg-yellow-500 text-slate-900 px-12 py-5 rounded-full font-black hover:bg-yellow-400 transition-all shadow-xl hover:shadow-yellow-200/50 active:scale-95" > 
           โปรเจคต์ 
           </Link>
            </motion.div>
        </div>
      </section>

      {/* ================= CONTENT ================= */}
      <section className="py-24 px-6 max-w-6xl mx-auto space-y-16">

        {/* -------- อาคารศูนย์ฯ -------- */}
        <div className="bg-white rounded-3xl shadow-lg p-10 md:p-14">
          <h2 className="text-3xl md:text-4xl font-black text-yellow-700 text-center mb-10">
            อาคารศูนย์ส่งเสริมและพัฒนาอาชีพเสริมนอกภาคการเกษตร
          </h2>

          {/* ตารางรูป 2x2 */}
          <table className="w-full border-collapse mb-10">
            <tbody>
              <tr>
                <td className="p-2 border">
                  <Image src="/images/s03.jpg" alt="" width={800} height={500} className="rounded-xl w-full h-60 object-cover" />
                </td>
                <td className="p-2 border">
                  <Image src="/images/s04.jpg" alt="" width={800} height={500} className="rounded-xl w-full h-60 object-cover" />
                </td>
              </tr>
              <tr>
                <td className="p-2 border">
                  <Image src="/images/s05.jpg" alt="" width={800} height={500} className="rounded-xl w-full h-60 object-cover" />
                </td>
                <td className="p-2 border">
                  <Image src="/images/s06.jpg" alt="" width={800} height={500} className="rounded-xl w-full h-60 object-cover" />
                </td>
              </tr>
            </tbody>
          </table>

          <p className="text-slate-800 text-lg leading-relaxed indent-10">
            <span className="font-bold">ศูนย์ศิลปาชีพ บางไทรฯ</span>
            ตั้งอยู่ที่ตำบลช้างใหญ่ อำเภอบางไทร จังหวัดพระนครศรีอยุธยา
            ดำเนินการโดยมูลนิธิส่งเสริมศิลปาชีพฯ
            เปิดให้เข้าชมฟรีทุกวัน เวลา 8.30 – 16.30 น.
          </p>
        </div>

        {/* -------- รถไฟเล็ก -------- */}
        <div className="bg-white rounded-3xl shadow-lg p-10 md:p-14">
          <Image
            src="/images/s02.jpg"
            alt="รถไฟเล็ก"
            width={800}
            height={500}
            className="rounded-xl w-full mb-8"
          />

          <p className="text-slate-800 text-lg leading-relaxed indent-10">
            <span className="font-bold">รถไฟเล็ก</span>
            ใช้รับส่งนักท่องเที่ยวภายในศูนย์ศิลปาชีพบางไทร
            เพื่ออำนวยความสะดวกในการเดินทางภายในพื้นที่กว้าง
          </p>
        </div>
      </section>
    </div>
  );
}
