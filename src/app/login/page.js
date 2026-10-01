"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase"; // ตรวจสอบว่า path ถูกต้องตามโครงสร้างโปรเจกต์

const heroImages = ["/images/B-Sci-scaled.jpg"];

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [index] = useState(0);

  const [majors, setMajors] = useState([]);
  const [years, setYears] = useState([]);

  const [formData, setFormData] = useState({
    username: "", 
    password: "", 
    fname: "", 
    lname: "", 
    idmajor: "", 
    idyear: ""
  });

  // โหลดข้อมูลสาขาและชั้นปีสำหรับหน้า Sign Up
  useEffect(() => {
    async function loadData() {
      const [{ data: majorData }, { data: yearData }] = await Promise.all([
        supabase.from("Major").select("*"),
        supabase.from("Year").select("*")
      ]);
      setMajors(majorData || []);
      setYears(yearData || []);
      
      // กำหนดค่าเริ่มต้นให้กับ dropdown
      if (majorData?.length > 0) setFormData(prev => ({ ...prev, idmajor: majorData[0].idmajor }));
      if (yearData?.length > 0) setFormData(prev => ({ ...prev, idyear: yearData[0].idyear }));
    }
    loadData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ฟังก์ชัน Login ที่แก้ไขให้ไปหน้า Allearn_uploadui
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data, error: err } = await supabase
        .from("Account")
        .select("idacc, role")
        .eq("auser", formData.username)
        .eq("apass", formData.password)
        .single();

      if (err || !data) {
        setError("Username หรือ Password ไม่ถูกต้อง");
      } else {
        // เก็บข้อมูลลง Session
        sessionStorage.setItem("idacc", data.idacc);
        sessionStorage.setItem("role", data.role);

        // ตรวจสอบ Role เพื่อนำทาง
        if (data.role === "admin") {
          router.push("/admin");
        } else {
          router.push("/Allearn_uploadui"); // เปลี่ยนจากหน้าหลักเป็นหน้าอัปโหลดตามคำขอ
        }
      }
    } catch (err) { 
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อ"); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error: err } = await supabase.from("Account").insert({
      idacc: crypto.randomUUID(), 
      auser: formData.username, 
      apass: formData.password,
      name: formData.fname, 
      surname: formData.lname, 
      idmajor: formData.idmajor,
      idyear: formData.idyear, 
      role: "user"
    });

    if (err) {
      alert(err.message);
    } else { 
      alert("สมัครสมาชิกสำเร็จ!"); 
      setIsLogin(true); 
    }
    setLoading(false);
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center overflow-x-hidden font-sans">
      
      {/* Background & Overlay */}
      <div className="absolute inset-0 z-0">
        <motion.div
          key={index}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImages[index]})` }}
        />
        <div className="absolute inset-0 bg-black/70" />
      </div>

      {/* Back Button - ปรับตำแหน่ง top ให้สูงขึ้นเพราะไม่มี Navbar */}
      <Link
        href="/"
        className="absolute top-10 left-10 z-20 bg-yellow-500 text-black px-6 py-2.5 rounded-full font-bold hover:bg-yellow-400 transition shadow-lg text-sm"
      >
        ← กลับไปหน้าหลัก
      </Link>

      {/* Auth Card */}
      <motion.div 
        layout
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className="relative z-20 bg-white p-12 rounded-[3.5rem] shadow-[0_25px_80px_rgba(0,0,0,0.5)] w-[95%] max-w-[450px] border border-slate-100 my-20"
      >
        <div className="text-center mb-10">
          <h2 className="text-slate-800 text-4xl font-black tracking-tighter uppercase italic">
            {isLogin ? "Sign In" : "Sign Up"}
          </h2>
          <div className="h-1.5 w-12 bg-yellow-400 mx-auto mt-2 rounded-full" />
        </div>

        {error && <p className="text-red-500 text-center text-sm mb-5 font-bold">{error}</p>}

        <AnimatePresence mode="wait">
          {isLogin ? (
            /* ================= LOGIN FORM ================= */
            <motion.form 
              key="login" 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleLogin} 
              className="space-y-8 px-2"
            >
              <div className="space-y-3">
                <label className="text-sm font-bold uppercase text-slate-400 ml-1 tracking-[0.2em]">Username</label>
                <input 
                  name="username" 
                  type="text" 
                  required 
                  onChange={handleChange}
                  placeholder="Enter your username"
                  className="w-full px-7 py-5 text-lg bg-slate-50 border border-slate-200 rounded-[1.5rem] outline-none focus:border-yellow-400 text-black transition-all shadow-sm" 
                />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-bold uppercase text-slate-400 ml-1 tracking-[0.2em]">Password</label>
                <input 
                  name="password" 
                  type="password" 
                  required 
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-7 py-5 text-lg bg-slate-50 border border-slate-200 rounded-[1.5rem] outline-none focus:border-yellow-400 text-black transition-all shadow-sm" 
                />
              </div>
              <button 
                type="submit" 
                disabled={loading} 
                className="w-full bg-yellow-400 text-black font-black py-5 rounded-[1.5rem] hover:bg-black hover:text-white transition-all text-base tracking-[0.2em] uppercase mt-4 shadow-xl active:scale-95"
              >
                {loading ? "Process..." : "Login Now"}
              </button>
              <p className="text-center text-sm text-slate-400 pt-4">
                ยังไม่มีบัญชี? <span onClick={() => setIsLogin(false)} className="text-yellow-600 font-bold cursor-pointer hover:underline underline-offset-8">สมัครสมาชิก</span>
              </p>
            </motion.form>
          ) : (
            /* ================= SIGN UP FORM ================= */
            <motion.form 
              key="signup" 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
              onSubmit={handleSignUp} 
              className="space-y-6 px-2"
            >
              <div className="space-y-3">
                <label className="text-[11px] font-bold uppercase text-slate-400 ml-1 tracking-[0.15em]">Account Information</label>
                <div className="grid grid-cols-1 gap-4">
                   <input name="username" placeholder="Username" required onChange={handleChange} className="w-full px-6 py-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl text-black outline-none focus:border-yellow-400" />
                   <input name="password" type="password" placeholder="Password" required onChange={handleChange} className="w-full px-6 py-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl text-black outline-none focus:border-yellow-400" />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold uppercase text-slate-400 ml-1 tracking-[0.15em]">Personal Details</label>
                <div className="grid grid-cols-2 gap-4">
                  <input name="fname" placeholder="First Name" required onChange={handleChange} className="w-full px-5 py-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl text-black outline-none focus:border-yellow-400" />
                  <input name="lname" placeholder="Last Name" required onChange={handleChange} className="w-full px-5 py-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl text-black outline-none focus:border-yellow-400" />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold uppercase text-slate-400 ml-1 tracking-[0.15em]">Academic</label>
                <div className="grid grid-cols-1 gap-4">
                  <select name="idmajor" onChange={handleChange} value={formData.idmajor} className="w-full px-6 py-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl text-black outline-none focus:border-yellow-400 cursor-pointer">
                    {majors.map(m => <option key={m.idmajor} value={m.idmajor}>{m.major_name}</option>)}
                  </select>
                  <select name="idyear" onChange={handleChange} value={formData.idyear} className="w-full px-6 py-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl text-black outline-none focus:border-yellow-400 cursor-pointer">
                    {years.map(y => <option key={y.idyear} value={y.idyear}>{y.year}</option>)}
                  </select>
                </div>
              </div>
              
              <button type="submit" disabled={loading} className="w-full bg-yellow-400 text-black font-black py-5 rounded-2xl hover:bg-black hover:text-white transition-all text-sm tracking-[0.2em] uppercase mt-6 shadow-xl active:scale-95">
                {loading ? "Saving..." : "Create Account"}
              </button>
              
              <p onClick={() => setIsLogin(true)} className="text-center text-xs text-slate-400 underline cursor-pointer hover:text-slate-800 pt-2 underline-offset-8">
                กลับไปหน้าเข้าสู่ระบบ
              </p>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}