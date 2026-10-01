"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { User, Search, Menu, X, LogOut } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const [lang, setLang] = useState("th");
  const [userImg, setUserImg] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const img = sessionStorage.getItem("profile_img");
    if (img) setUserImg(img);
  }, []);

  const translations = {
    th: {
      home: "หน้าแรก",
      project: "โปรเจคต์",
      Allearn_professor: "อาจารย์",
      contact: "ติดต่อ",
      searchPlaceholder: "ค้นหาโปรเจคต์หรือชื่ออาจารย์...",
      subject: "หมวดหมู่แนะนำ",
      professor: "อาจารย์ยอดนิยม",
      profile: "โปรไฟล์ของฉัน",
      logout: "ออกจากระบบ"
    },
    en: {
      home: "Home",
      project: "Projects",
      Allearn_professor: "Professors",
      contact: "Contact",
      searchPlaceholder: "Search projects or names...",
      subject: "Recommended Categories",
      professor: "Popular Professors",
      profile: "My Profile",
      logout: "Logout"
    },
  };

  const t = translations[lang];

  const navLinks = [
    { key: "home", href: "/" },
    { key: "project", href: "/project" }, // ลิงก์ไปหน้าโปรเจคต์
    { key: "Allearn_professor", href: "/Allearn_professor" },
    { key: "contact", href: "/contact" },
  ];

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = "/login";
  };

  return (
    <nav className="fixed w-full top-0 bg-white/80 backdrop-blur-xl z-[100] border-b border-slate-200/50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        
        {/* LOGO */}
        <Link href="/" className="group">
          <span className="text-2xl font-black text-slate-900 tracking-tighter transition-all group-hover:tracking-normal">
            RMUTP.<span className="text-yellow-500">SCI</span>
          </span>
        </Link>

        {/* Desktop Menu Links */}
        <div className="hidden md:flex items-center space-x-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] transition-all hover:text-yellow-600 ${
                  isActive ? "text-yellow-600" : "text-slate-500"
                }`}
              >
                <span className="relative z-10">{t[link.key]}</span>
                {isActive && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 bg-yellow-50 rounded-xl -z-0"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* SEARCH BAR */}
        <div className="hidden lg:flex items-center flex-1 max-w-xs mx-8 relative">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchOpen(true)}
              onBlur={() => setTimeout(() => setIsSearchOpen(false), 200)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-slate-100 rounded-2xl py-2.5 px-10 text-[11px] font-bold focus:ring-2 focus:ring-yellow-400 outline-none transition-all"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
          {/* ... ส่วน Search Dropdown เหมือนเดิม ... */}
        </div>

        {/* RIGHT SIDE */}
        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={() => setLang(lang === "th" ? "en" : "th")}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[10px] font-black border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            {lang === "th" ? "EN" : "TH"}
          </button>

          <div className="flex items-center gap-2 bg-slate-50 p-1 pr-4 rounded-2xl border border-slate-100">
            <Link
              href="/Allearn_profile"
              className="relative w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center overflow-hidden hover:scale-105 transition-transform"
            >
              {userImg ? (
                <img src={userImg} alt="profile" className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </Link>
            <button onClick={handleLogout} className="text-slate-400 hover:text-red-500 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-3">
          <button onClick={() => setIsMobileOpen(true)} className="p-2 bg-slate-100 rounded-xl">
            <Menu className="w-5 h-5 text-slate-900" />
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              className="fixed top-0 right-0 w-80 h-screen bg-white shadow-[-20px_0_50px_rgba(0,0,0,0.1)] p-8 z-50 flex flex-col"
            >
              <div className="flex justify-between items-center mb-12">
                <span className="font-black text-xl tracking-tighter">MENU</span>
                <button onClick={() => setIsMobileOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex flex-col gap-6 flex-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileOpen(false)}
                    className="text-2xl font-black text-slate-900 hover:text-yellow-500 transition-colors uppercase italic"
                  >
                    {t[link.key]}
                  </Link>
                ))}
              </div>

              <div className="pt-8 border-t border-slate-100 space-y-4">
                <Link href="/Allearn_profile" className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl font-bold">
                  <User className="w-5 h-5" /> {t.profile}
                </Link>
                <button onClick={handleLogout} className="w-full flex items-center gap-4 p-4 text-red-500 font-bold">
                  <LogOut className="w-5 h-5" /> {t.logout}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
}