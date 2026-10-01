"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [majors, setMajors] = useState([]);
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    fname: "",
    lname: "",
    idmajor: "",
    idyear: ""
  });

  useEffect(() => {
    async function loadData() {
      const [{ data: majorData }, { data: yearData }] = await Promise.all([
        supabase.from("Major").select("*"),
        supabase.from("Year").select("*")
      ]);
      setMajors(majorData || []);
      setYears(yearData || []);
      
      if (majorData?.length > 0) setFormData(prev => ({ ...prev, idmajor: majorData[0].idmajor }));
      if (yearData?.length > 0) setFormData(prev => ({ ...prev, idyear: yearData[0].idyear }));
    }
    loadData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("Account")
        .select("idacc, role")
        .eq("auser", formData.username)
        .eq("apass", formData.password)
        .single();

      if (error || !data) {
        alert("Username หรือ Password ไม่ถูกต้อง");
      } else {
        sessionStorage.setItem("idacc", data.idacc);
        sessionStorage.setItem("role", data.role);
        router.push(data.role === "admin" ? "/admin" : "/");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    const { username, password, fname, lname, idmajor, idyear } = formData;
    if (!username || !password || !fname || !lname) return alert("กรุณากรอกข้อมูลให้ครบ");

    setLoading(true);
    const { error } = await supabase.from("Account").insert({
      idacc: crypto.randomUUID(),
      auser: username,
      apass: password,
      name: fname,
      surname: lname,
      idmajor: idmajor,
      idyear: idyear,
      role: "user"
    });

    if (error) {
      alert(error.message);
    } else {
      alert("สมัครสมาชิกสำเร็จ!");
      setIsLogin(true);
    }
    setLoading(false);
  };

  return (
    // เปลี่ยนพื้นหลังเป็นสีขาว และเอาลายนเส้นออกเพื่อให้ดูคลีน
    <div className="bg-white min-h-screen font-sans flex flex-col relative">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center p-6 z-10">
        <motion.div
          layout
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          // เพิ่มกรอบสีเทาอ่อนให้ตัวฟอร์ม (Border & Shadow)
          className="w-full max-w-[380px] bg-white p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-slate-100"
        >
          {/* Logo Section */}
          <div className="text-center mb-6">
            <h2 className="text-slate-800 text-3xl font-black tracking-tighter">สมัครสมาชิก</h2>
            <div className="h-1 w-8 bg-yellow-400 mx-auto mt-1 rounded-full" /> {/* เส้นตกแต่งสีเหลือง */}
          </div>

          <AnimatePresence mode="wait">
            {isLogin ? (
              <motion.form 
                key="login"
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleLogin} 
                className="space-y-4"
              >
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 ml-1">Username</label>
                  <input name="username" type="text" required onChange={handleChange} 
                    className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 ml-1">Password</label>
                  <input name="password" type="password" required onChange={handleChange} 
                    className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all" 
                  />
                </div>
                <button type="submit" disabled={loading} 
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold py-3 rounded-lg shadow-sm mt-4 transition-colors active:scale-[0.98] disabled:opacity-50">
                  {loading ? "PLEASE WAIT..." : "LOGIN"}
                </button>
                <div className="text-center mt-4">
                  <p className="text-slate-500 text-xs">
                    ยังไม่มีบัญชี? <span onClick={() => setIsLogin(false)} className="text-yellow-600 font-bold cursor-pointer hover:underline">สมัครสมาชิก</span>
                  </p>
                </div>
              </motion.form>
            ) : (
              <motion.form 
                key="signup"
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleSignUp} 
                className="space-y-3"
              >
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">Username</label>
                  <input name="username" required onChange={handleChange} 
                    className="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 transition-all" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">Password</label>
                  <input name="password" type="password" required onChange={handleChange} 
                    className="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 transition-all" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">ชื่อ</label>
                    <input name="fname" placeholder="First Name" required onChange={handleChange} 
                      className="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">นามสกุล</label>
                    <input name="lname" placeholder="Last Name" required onChange={handleChange} 
                      className="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400" 
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">สาขา</label>
                  <select name="idmajor" onChange={handleChange} value={formData.idmajor} 
                    className="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 cursor-pointer">
                    {majors.map(m => <option key={m.idmajor} value={m.idmajor}>{m.major_name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">ชั้นปี</label>
                  <select name="idyear" onChange={handleChange} value={formData.idyear} 
                    className="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-yellow-400 cursor-pointer">
                    {years.map(y => <option key={y.idyear} value={y.idyear}>{y.year}</option>)}
                  </select>
                </div>
                {/* ปุ่มสีเหลืองสำหรับ SIGN UP */}
                <button type="submit" disabled={loading} 
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold py-3 rounded-lg shadow-sm mt-3 transition-colors active:scale-[0.98]">
                  {loading ? "SAVING..." : "SIGN UP"}
                </button>
                <div className="text-center mt-2">
                  <p onClick={() => setIsLogin(true)} className="text-slate-500 text-xs font-medium underline cursor-pointer hover:text-slate-800 transition-colors">
                    กลับไป Login
                  </p>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
}