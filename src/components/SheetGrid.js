"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function SheetGrid() {
  const [sheets, setSheets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecommendedSheets() {
      setLoading(true);

      const { data, error } = await supabase
        .from("Sheet")
        .select(`
          created_at,
          file_url,
          sheet_cover
        `)
        .order("created_at", { ascending: false })
        .limit(6);

      if (error) {
        console.error("Supabase error:", error);
      } else {
        setSheets(data || []);
      }

      setLoading(false);
    }

    fetchRecommendedSheets();
  }, []);

  if (loading)
    return (
      <div className="py-10 text-center font-bold text-slate-400 animate-pulse">
        กำลังโหลดชีทแนะนำ...
      </div>
    );

  if (sheets.length === 0)
    return (
      <div className="text-center text-slate-400 py-10">
        ยังไม่มีชีทในระบบ
      </div>
    );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {sheets.map((s) => (
        <motion.div
          key={s.created_at}
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          whileHover={{ y: -10 }}
        >
          <Link
            href={s.file_url}
            target="_blank"
            className="group relative h-[400px] rounded-[2.5rem] overflow-hidden shadow-xl bg-slate-200 block border-4 border-white"
          >
            <Image
              src={s.sheet_cover || "/Exsheet.png"}
              alt="Sheet"
              fill
              className="object-cover opacity-80 group-hover:opacity-100 transition-all duration-500 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

            <div className="absolute bottom-0 p-8 w-full text-white">
              <span className="bg-yellow-400 text-black px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                เอกสารการเรียน
              </span>

              <h3 className="text-2xl font-black mt-2 leading-tight group-hover:text-yellow-300 transition-colors">
                Study Sheet
              </h3>

              <p className="mt-4 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                View PDF →
              </p>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}