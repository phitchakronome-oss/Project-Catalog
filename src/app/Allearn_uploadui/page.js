"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [subjects, setSubjects] = useState([]);
  const [professors, setProfessors] = useState([]);
  const [majors, setMajors] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // 'success' | 'error' | null
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    sheet_name: "",
    description: "",
    idsubject: "",
    idprofessor: "",
    idmajor: ""
  });

  const fetchData = useCallback(async () => {
    const { data: subData } = await supabase.from("Subject").select("*").order("subject_name");
    const { data: majData } = await supabase.from("Major").select("*").order("major_name");
    setSubjects(subData || []);
    setMajors(majData || []);
  }, []);

  useEffect(() => {
    const idacc = sessionStorage.getItem("idacc");
    if (!idacc) {
      router.push("/login");
    } else {
      fetchData();
    }
  }, [router, fetchData]);

  useEffect(() => {
    if (!formData.idsubject) {
      setProfessors([]);
      return;
    }
    const fetchProf = async () => {
      const { data, error } = await supabase
        .from("professor_subject")
        .select(`idprofessor, Professor ( name, surname )`)
        .eq("idsubject", formData.idsubject);

      if (error) {
        console.error("fetch professors error:", error);
        return;
      }

      const formatted = data?.map(p => ({
        id: p.idprofessor,
        name: p.Professor ? `${p.Professor.name} ${p.Professor.surname}` : "ไม่ระบุชื่อ"
      })) || [];
      setProfessors(formatted);
    };
    fetchProf();
  }, [formData.idsubject]);

  const handleUpload = async () => {
    setUploadStatus(null);
    setErrorMsg("");

    const idacc = sessionStorage.getItem("idacc");

    if (!idacc) {
      setErrorMsg("Session หมดอายุ กรุณาล็อกอินใหม่");
      setUploadStatus("error");
      return;
    }

    if (!selectedFile) {
      setErrorMsg("กรุณาเลือกไฟล์ PDF");
      setUploadStatus("error");
      return;
    }
    if (!formData.sheet_name.trim()) {
      setErrorMsg("กรุณากรอกชื่อชีทสรุป");
      setUploadStatus("error");
      return;
    }
    if (!formData.idmajor) {
      setErrorMsg("กรุณาเลือกคณะ/สาขา");
      setUploadStatus("error");
      return;
    }
    if (!formData.idsubject) {
      setErrorMsg("กรุณาเลือกวิชา");
      setUploadStatus("error");
      return;
    }

    setIsUploading(true);

    try {
      // 1. Upload ไฟล์ขึ้น Storage
      const fileExt = selectedFile.name.split('.').pop();
      const safeFileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

      console.log("กำลังอัปโหลดไฟล์:", safeFileName);

      const { data: storageData, error: storageError } = await supabase.storage
        .from("sheets")
        .upload(safeFileName, selectedFile, { upsert: false });

      if (storageError) {
        console.error("Storage error:", storageError);
        throw new Error(`อัปโหลดไฟล์ไม่สำเร็จ: ${storageError.message}`);
      }

      console.log("อัปโหลดไฟล์สำเร็จ:", storageData);

      const { data: urlData } = supabase.storage.from("sheets").getPublicUrl(safeFileName);
      console.log("Public URL:", urlData.publicUrl);

      // 2. Insert ข้อมูลลง DB
      const insertPayload = {
        sheet_name: formData.sheet_name.trim(),
        description: formData.description.trim() || null,
        file_path: safeFileName,
        file_url: urlData.publicUrl,
        idsubject: formData.idsubject,
        idprofessor: formData.idprofessor || null,
        idmajor: formData.idmajor,
        idacc: idacc
      };

      console.log("กำลัง insert ลง DB:", insertPayload);

      const { data: insertData, error: dbError } = await supabase
        .from("Sheet")
        .insert([insertPayload])
        .select(); // ดึงข้อมูลที่ insert กลับมาด้วยเพื่อยืนยัน

      if (dbError) {
        console.error("DB insert error:", dbError);
        // ลบไฟล์ออกจาก storage ถ้า DB insert ล้มเหลว
        await supabase.storage.from("sheets").remove([safeFileName]);
        throw new Error(`บันทึกข้อมูลไม่สำเร็จ: ${dbError.message}`);
      }

      console.log("Insert สำเร็จ:", insertData);

      setUploadStatus("success");

      // รอ 1.5 วินาทีให้ผู้ใช้เห็น success message แล้วค่อย redirect
      setTimeout(() => {
        router.push("/Allearn_profile");
      }, 1500);

    } catch (err) {
      console.error("Upload error:", err);
      setErrorMsg(err.message || "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ");
      setUploadStatus("error");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black font-sans">
      <Navbar />
      <main className="max-w-5xl mx-auto pt-32 px-6 pb-20">
        <h1 className="text-4xl font-black mb-10 italic uppercase tracking-tighter">
          อัปโหลดชีทสรุป<span className="text-yellow-500">.</span>
        </h1>

        {/* Status Messages */}
        {uploadStatus === "success" && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3">
            <span className="text-2xl">✅</span>
            <div>
              <p className="font-bold text-green-700">อัปโหลดสำเร็จ!</p>
              <p className="text-sm text-green-600">กำลังพาไปยังหน้า My Shop...</p>
            </div>
          </div>
        )}

        {uploadStatus === "error" && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
            <span className="text-2xl">❌</span>
            <div>
              <p className="font-bold text-red-700">เกิดข้อผิดพลาด</p>
              <p className="text-sm text-red-600">{errorMsg}</p>
            </div>
          </div>
        )}

        <div className="bg-[#FFF9E5] rounded-[3rem] shadow-2xl p-10 flex flex-col md:flex-row gap-10 border-8 border-white">
          {/* File Upload Area */}
          <div className="md:w-1/3">
            <div
              onClick={() => !isUploading && fileInputRef.current?.click()}
              className={`w-full aspect-[3/4] bg-white border-4 border-dashed rounded-[2rem] flex flex-col items-center justify-center transition-all
                ${isUploading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:border-blue-400'}
                ${selectedFile ? 'border-green-400' : 'border-slate-300'}
              `}
            >
              <input
                type="file"
                hidden
                ref={fileInputRef}
                accept=".pdf"
                onChange={(e) => {
                  setSelectedFile(e.target.files[0]);
                  setUploadStatus(null);
                }}
              />
              <div className="text-6xl mb-4">
                {selectedFile ? "✅" : "📄"}
              </div>
              <p className="text-[10px] text-slate-500 font-bold text-center px-4 break-all">
                {selectedFile ? selectedFile.name : "คลิกเลือกไฟล์ PDF"}
              </p>
              {selectedFile && (
                <p className="text-[9px] text-slate-400 mt-1">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              )}
            </div>
          </div>

          {/* Form */}
          <div className="flex-1 space-y-4">
            <input
              type="text"
              placeholder="ชื่อชีทสรุป..."
              className="w-full bg-blue-600 text-white p-5 rounded-2xl font-bold outline-none shadow-lg placeholder-blue-300"
              value={formData.sheet_name}
              onChange={(e) => setFormData({ ...formData, sheet_name: e.target.value })}
              disabled={isUploading}
            />

            <div className="grid grid-cols-1 gap-4">
              {/* คณะ/สาขา */}
              <select
                className="p-4 rounded-xl bg-green-500 text-white font-bold outline-none"
                value={formData.idmajor}
                onChange={(e) => setFormData({ ...formData, idmajor: e.target.value })}
                disabled={isUploading}
              >
                <option value="">เลือกคณะ/สาขา (จำเป็น)</option>
                {majors.map(m => (
                  <option key={m.idmajor} value={m.idmajor} className="text-black">
                    {m.major_name}
                  </option>
                ))}
              </select>

              <div className="flex gap-4">
                {/* วิชา */}
                <select
                  className="flex-1 p-4 rounded-xl bg-blue-400 text-white font-bold outline-none"
                  value={formData.idsubject}
                  onChange={(e) => setFormData({ ...formData, idsubject: e.target.value, idprofessor: "" })}
                  disabled={isUploading}
                >
                  <option value="">เลือกวิชา</option>
                  {subjects.map(s => (
                    <option key={s.idsubject} value={s.idsubject} className="text-black">
                      {s.subject_name}
                    </option>
                  ))}
                </select>

                {/* อาจารย์ */}
                <select
                  className="flex-1 p-4 rounded-xl bg-red-400 text-white font-bold outline-none disabled:opacity-60"
                  value={formData.idprofessor}
                  onChange={(e) => setFormData({ ...formData, idprofessor: e.target.value })}
                  disabled={!professors.length || isUploading}
                >
                  <option value="">เลือกอาจารย์</option>
                  {professors.map(p => (
                    <option key={p.id} value={p.id} className="text-black">
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <textarea
              placeholder="รายละเอียด..."
              className="w-full p-5 rounded-2xl bg-white border-2 border-slate-200 h-24 outline-none text-black resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={isUploading}
            />

            <button
              onClick={handleUpload}
              disabled={isUploading || uploadStatus === "success"}
              className={`w-full py-4 text-white font-black rounded-2xl shadow-xl transition-all
                ${isUploading ? 'bg-slate-400 cursor-not-allowed' : ''}
                ${uploadStatus === "success" ? 'bg-green-500 cursor-not-allowed' : ''}
                ${!isUploading && uploadStatus !== "success" ? 'bg-yellow-400 hover:bg-black' : ''}
              `}
            >
              {isUploading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  กำลังอัปโหลด...
                </span>
              ) : uploadStatus === "success" ? (
                "✅ สำเร็จแล้ว!"
              ) : (
                "UPLOAD NOW"
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
