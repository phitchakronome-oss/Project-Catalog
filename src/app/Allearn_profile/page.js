"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import EditProfileModal from "@/components/EditProfileModal";

export default function ProfilePage() {

  const [user, setUser] = useState(null);
  const [mySheets, setMySheets] = useState([]);
  const [favSheets, setFavSheets] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [idAcc, setIdAcc] = useState(null);

  useEffect(() => {

    const id = sessionStorage.getItem("idacc");

    if (!id) {
      window.location.href = "/login";
      return;
    }

    setIdAcc(id);
    fetchData(id);

  }, []);

  async function fetchData(id) {

    setLoading(true);

    try {

      const { data: userData } = await supabase
        .from("Account")
        .select(`
          name,
          surname,
          profile_img,
          Major(major_name),
          Year(year)
        `)
        .eq("idacc", id)
        .single();

      setUser(userData);

      const { data: myData } = await supabase
        .from("Sheet")
        .select(`
          file_url,
          sheet_cover,
          created_at
        `)
        .eq("idacc", id)
        .order("created_at", { ascending: false });

      setMySheets(myData || []);

      const { data: favData } = await supabase
        .from("favsheet")
        .select(`
          Sheet(file_url, sheet_cover)
        `)
        .eq("idacc", id);

      const cleanFavs =
        favData?.map((f) => f.Sheet).filter(Boolean) || [];

      setFavSheets(cleanFavs);

    } catch (err) {

      console.error("Fetch error:", err);

    } finally {

      setLoading(false);

    }

  }

  const handleLogout = () => {

    sessionStorage.clear();
    window.location.href = "/login";

  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );

  return (

    <div className="bg-[#f1f5f9] min-h-screen font-sans pb-20">

      <Navbar />

      <main className="max-w-6xl mx-auto pt-32 px-6">

        <section className="bg-white rounded-[3rem] p-10 shadow-xl border border-white relative flex flex-col md:flex-row gap-10 items-center mb-16">

          <div className="flex flex-col items-center">

            <div className="relative w-52 h-52 rounded-full ring-4 ring-yellow-400 ring-offset-4 overflow-hidden shadow-2xl">

              <Image
                src={user?.profile_img || "/Exprofile.png"}
                alt="Profile"
                fill
                className="object-cover"
              />

            </div>

            <button
              onClick={handleLogout}
              className="mt-6 px-8 py-2 bg-red-500 text-white rounded-full font-bold text-sm"
            >
              LOGOUT
            </button>

          </div>

          <div className="text-center md:text-left flex-1">

            <h1 className="text-4xl font-black text-slate-800 mb-2">
              สวัสดี!,{" "}
              <span className="text-blue-700">
                {user?.name}
              </span>{" "}
              {user?.surname}
            </h1>

            <div className="flex gap-3 mb-6 justify-center md:justify-start">

              <span className="bg-blue-600 text-white px-5 py-1.5 rounded-full text-xs font-bold">
                {user?.Major?.major_name}
              </span>

              <span className="bg-cyan-100 text-cyan-800 px-5 py-1.5 rounded-full text-xs font-bold border border-cyan-200">
                ชั้นปีที่ {user?.Year?.year}
              </span>

            </div>

          </div>

        </section>

        <SheetGrid
          title="ชีทของฉัน"
          data={mySheets}
          icon="fa-file-invoice"
          emptyMsg="คุณยังไม่ได้อัปโหลดชีทเลย"
          showBtn={true}
        />

        <SheetGrid
          title="ชีทที่ถูกใจ"
          data={favSheets}
          icon="fa-heart"
          iconColor="text-red-500"
          emptyMsg="ยังไม่มีชีทที่ถูกใจ"
        />

      </main>

      <AnimatePresence>
        {isModalOpen && (
          <EditProfileModal
            user={user}
            idAcc={idAcc}
            onClose={() => setIsModalOpen(false)}
            onSave={() => fetchData(idAcc)}
          />
        )}
      </AnimatePresence>

    </div>

  );

}

function SheetGrid({
  title,
  data,
  icon,
  iconColor = "text-blue-900",
  emptyMsg,
  showBtn = false
}) {

  return (

    <div className="mb-20">

      <div className="flex justify-between items-end border-b-2 border-slate-200 pb-4 mb-8">

        <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">
          <i className={`fa-solid ${icon} ${iconColor}`}></i>
          {title}
        </h2>

        {showBtn && (

          <Link
            href="/Allearn_uploadui"
            className="bg-yellow-400 hover:bg-black hover:text-white text-black px-6 py-2 rounded-2xl font-bold text-sm shadow-md transition-all"
          >
            + เพิ่มชีทใหม่
          </Link>

        )}

      </div>

      {data.length === 0 ? (

        <div className="py-20 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-200 text-slate-400">
          {emptyMsg}
        </div>

      ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {data.map((sheet, index) => (

            <Link
              key={index}
              href={sheet.file_url}
              target="_blank"
              className="bg-white rounded-[2rem] shadow-sm hover:shadow-xl transition-all overflow-hidden block group border border-slate-50"
            >

              <div className="relative h-48 bg-slate-100 overflow-hidden">

                <Image
                  src={sheet.sheet_cover || "/Exsheet.png"}
                  alt="Sheet"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform"
                />

              </div>

              <div className="p-6 text-center">

                <h3 className="font-bold text-slate-800">
                  Study Sheet
                </h3>

              </div>

            </Link>

          ))}

        </div>

      )}

    </div>

  );

}