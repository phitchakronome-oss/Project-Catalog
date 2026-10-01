"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { motion } from "framer-motion";
import Image from "next/image";

const itemVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 }
};

export default function ProfessorList() {
  const [prof, setProf] = useState([]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("Professor").select("*").order("idprofessor");
      setProf(data || []);
    }
    load();
  }, []);

  return (
    <div className="flex gap-8 overflow-x-auto pb-8 pt-2 px-2 scrollbar-hide shrink-0">
      {prof.map((p) => (
        <motion.a
          key={p.idprofessor}
          href={`/professor?id=${p.idprofessor}`}
          variants={itemVariants}
          whileHover={{ y: -10 }}
          className="min-w-[220px] bg-white p-8 rounded-[2.5rem] shadow-xl text-center group border border-transparent hover:border-yellow-400 transition-all"
        >
          <div className="relative w-28 h-28 mx-auto mb-4 rounded-full overflow-hidden border-4 border-slate-50 group-hover:border-yellow-100 transition-all">
            <Image 
               src={p.img_professor || "/professor-default.jpg"} 
               alt={p.name} 
               fill 
               className="object-cover"
            />
          </div>
          <h3 className="text-lg font-bold text-slate-800 group-hover:text-yellow-600 transition-colors">
            {p.name} <br/> <span className="text-sm font-medium text-slate-400">{p.surname}</span>
          </h3>
        </motion.a>
      ))}
    </div>
  );
}