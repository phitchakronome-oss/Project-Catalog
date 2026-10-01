"use client";

import Navbar from "@/components/Navbar";
import SheetGrid from "@/components/SheetGrid";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="bg-slate-50 min-h-screen text-black font-sans">
      <Navbar />
      <main className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
        
        {/* ส่วนหัวข้อแนะนำ */}
        <section>
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-12 flex items-end justify-between"
          >
            <div>
              <h2 className="text-5xl font-black italic uppercase tracking-tighter">
                ชีทแนะนำ<span className="text-yellow-500">ล่าสุด.</span>
              </h2>
              <p className="text-slate-400 font-bold text-sm mt-2 uppercase tracking-widest">
                Recommended for your success
              </p>
            </div>
          </motion.div>

          {/* เรียกใช้ Component ที่เราเขียนไว้ข้างบน */}
          <SheetGrid />
        </section>

      </main>
    </div>
  );
}