"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export default function AllearnProfessorPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id"); // ดึงค่า ?id=...

  const [professors, setProfessors] = useState([]); // สำหรับหน้ารวม
  const [prof, setProf] = useState(null);           // สำหรับหน้า Detail
  const [subjects, setSubjects] = useState([]);     // สำหรับหน้า Detail
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      if (id) {
        // --- 1. ถ้ามี ID ให้ดึงข้อมูลอาจารย์คนนั้น ---
        const { data: profData } = await supabase
          .from("Professor")
          .select("*, Major(major_name)")
          .eq("idprofessor", id)
          .single();
        
        const { data: subData } = await supabase
          .from("professor_subject")
          .select("Subject(*)")
          .eq("idprofessor", id);

        setProf(profData);
        setSubjects(subData || []);
      } else {
        // --- 2. ถ้าไม่มี ID ให้ดึงรายชื่อทั้งหมด ---
        const { data } = await supabase
          .from("Professor")
          .select("*")
          .order("idprofessor");
        setProfessors(data || []);
      }
      setLoading(false);
    }
    loadData();
  }, [id]);

  // ==========================================
  // CASE 1: หน้าแสดงรายละเอียดอาจารย์ (เมื่อมี id ใน URL)
  // ==========================================
  if (id) {
    if (loading) return <><Navbar /><div className="pt-32 text-center">กำลังโหลดข้อมูล...</div></>;
    if (!prof) return <><Navbar /><div className="pt-32 text-center">ไม่พบข้อมูลอาจารย์</div></>;

    return (
      <div className="min-h-screen bg-[#f5f7fa]">
        <Navbar />
        <div className="max-w-5xl mx-auto px-6 pt-32 pb-12">
          <div className="bg-white rounded-[40px] p-10 shadow-lg flex flex-col md:flex-row gap-10 items-center">
            <img 
              src={prof.img_professor || "/img/professor-default.jpg"} 
              className="w-64 h-80 object-cover rounded-3xl border-4 border-yellow-400 shadow-md"
            />
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-[#1f3c88] mb-2">{prof.name} {prof.surname}</h1>
              <p className="text-gray-500 text-lg mb-4">{prof.Eng_name}</p>
              <div className="flex items-center gap-2 text-gray-600 mb-6">
                <span>📧</span> {prof.professor_email || "ไม่ระบุอีเมล"}
              </div>

              <h4 className="font-bold text-[#1f3c88] mb-2">สาขาวิชา</h4>
              <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm">{prof.Major?.major_name || "ทั่วไป"}</span>

              <h4 className="font-bold text-[#1f3c88] mt-6 mb-2">วิชาที่สอน</h4>
              <div className="flex flex-wrap gap-2">
                {subjects.map((s, i) => (
                  <span key={i} className="bg-yellow-400 px-4 py-1 rounded-full text-sm font-medium">
                    {s.Subject?.subject_name}
                  </span>
                ))}
              </div>
              
              <div className="mt-8">
                <Link href="/Allearn_professor" className="text-blue-600 hover:underline font-medium">
                  ← กลับไปหน้ารายชื่อ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // CASE 2: หน้าแสดงรายชื่ออาจารย์ทั้งหมด (โค้ดเดิมของคุณ)
  // ==========================================
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 pt-32 pb-12">
        <div className="mb-12">
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">
            คณาจารย์<span className="text-yellow-500">.</span>
          </h1>
          <p className="text-slate-500 text-sm uppercase tracking-widest font-bold">Our Professors</p>
        </div>

        {loading ? (
          <div className="text-center py-20 animate-pulse text-gray-400">กำลังโหลด...</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {professors.map((p) => (
              <Link 
                key={p.idprofessor} 
                href={`/Allearn_professor?id=${p.idprofessor}`}
                className="bg-yellow-400 p-6 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all hover:-translate-y-2 flex flex-col items-center text-center group"
              >
                <img 
                  src={p.img_professor || "/img/professor-default.jpg"} 
                  className="w-20 h-20 rounded-full object-cover border-4 border-white mb-4 group-hover:scale-110 transition-transform"
                />
                <h3 className="text-black font-black text-xs uppercase leading-tight">
                  {p.name} <br/> {p.surname}
                </h3>
                <div className="mt-3 w-8 h-1 bg-black/20 rounded-full group-hover:w-12 transition-all" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}