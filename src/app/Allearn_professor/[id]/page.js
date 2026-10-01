"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function ProfessorDetail() {
  const params = useParams();
  const id = params.id;

  const [prof, setProf] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [otherProfs, setOtherProfs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function loadData() {
      setLoading(true);
      
      // 1. ดึงข้อมูลอาจารย์ และ สาขา (Major)
      const { data: profData, error: profError } = await supabase
        .from("Professor")
        .select(`
          idprofessor, name, surname, Eng_name, professor_email, img_professor,
          Major ( major_name )
        `)
        .eq("idprofessor", id)
        .single();

      if (profError) {
        console.error("Error loading professor:", profError);
        setLoading(false);
        return;
      }

      // 2. ดึงวิชาที่สอน (ผ่าน Table Join: professor_subject)
      const { data: subData } = await supabase
        .from("professor_subject")
        .select(`
          Subject ( idsubject, subject_name, idyear )
        `)
        .eq("idprofessor", id);

      // 3. ดึงอาจารย์ท่านอื่น (จำกัด 10 ท่าน)
      const { data: others } = await supabase
        .from("Professor")
        .select("idprofessor, name, surname, img_professor")
        .neq("idprofessor", id)
        .limit(10);

      setProf(profData);
      setSubjects(subData || []);
      setOtherProfs(others || []);
      setLoading(false);
    }

    loadData();
  }, [id]);

  if (loading) return <div style={styles.centerText}>กำลังโหลด...</div>;
  if (!prof) return <div style={styles.centerText}>ไม่พบข้อมูลอาจารย์</div>;

  return (
    <div style={styles.body}>
      {/* ส่วนข้อมูลอาจารย์หลัก */}
      <div style={styles.container}>
        <section style={styles.cardMain}>
          <div style={styles.left}>
            <img 
              src={prof.img_professor || "/img/professor-default.jpg"} 
              alt="profile" 
              style={styles.profileImg}
            />
          </div>
          
          <div style={styles.info}>
            <h1 style={styles.nameTh}>{prof.name} {prof.surname}</h1>
            <p style={styles.nameEn}>{prof.Eng_name}</p>
            
            <div style={styles.email}>
              <span>📧</span> {prof.professor_email || "ไม่ระบุอีเมล"}
            </div>

            <h4 style={styles.subTitle}>อาจารย์ประจำสาขา</h4>
            <span style={styles.tagBlue}>{prof.Major?.major_name || "ทั่วไป"}</span>

            <h4 style={styles.subTitle}>วิชาที่สอน</h4>
            <div style={styles.tagGroup}>
              {subjects.length > 0 ? (
                subjects.map((item, index) => (
                  <Link 
                    key={index} 
                    href={`/years?idyear=${item.Subject?.idyear}&target_sub=${item.Subject?.idsubject}`}
                    style={styles.tagYellow}
                  >
                    {item.Subject?.subject_name}
                  </Link>
                ))
              ) : (
                <p style={{ color: "#888", fontSize: "14px" }}>ไม่มีข้อมูลวิชา</p>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* ส่วนอาจารย์ท่านอื่น */}
      <section style={styles.sectionOthers}>
        <h2 style={styles.othersTitle}>อาจารย์ท่านอื่น</h2>
        <div style={styles.scrollContainer}>
          {otherProfs.map((p) => (
            <Link key={p.idprofessor} href={`/blog/${p.idprofessor}`} style={styles.linkNoLine}>
              <div style={styles.cardSmall}>
                <img 
                  src={p.img_professor || "/img/professor-default.jpg"} 
                  alt={p.name} 
                  style={styles.smallImg}
                />
                <h3 style={styles.smallName}>{p.name}<br/>{p.surname}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

// สไตล์แบบ Inline (เพื่อให้ใกล้เคียงกับ CSS เดิมที่คุณเขียนมา)
const styles = {
  body: { backgroundColor: "#f5f7fa", minHeight: "100vh", padding: "40px 0" },
  container: { maxWidth: "1100px", margin: "0 auto", padding: "0 20px" },
  centerText: { padding: "100px", textAlign: "center", fontSize: "20px" },
  cardMain: {
    display: "flex", gap: "50px", padding: "45px", backgroundColor: "#fff",
    borderRadius: "40px", boxShadow: "0 15px 35px rgba(0,0,0,0.05)", alignItems: "center", flexWrap: "wrap"
  },
  profileImg: {
    width: "260px", height: "330px", objectFit: "cover", borderRadius: "25px",
    border: "4px solid #f7d046", boxShadow: "0 10px 20px rgba(0,0,0,0.1)"
  },
  info: { flex: 1 },
  nameTh: { fontSize: "34px", color: "#1f3c88", margin: 0, fontWeight: "600" },
  nameEn: { fontSize: "18px", color: "#666", marginBottom: "8px" },
  email: { color: "#777", marginBottom: "20px", display: "flex", gap: "8px" },
  subTitle: { margin: "20px 0 10px 0", color: "#1f3c88", fontSize: "17px" },
  tagBlue: { padding: "7px 18px", borderRadius: "20px", backgroundColor: "#2f6bff", color: "#fff", fontSize: "13px", fontWeight: "500" },
  tagYellow: { 
    padding: "7px 18px", borderRadius: "20px", backgroundColor: "#f7d046", color: "#000", 
    fontSize: "13px", fontWeight: "500", textDecoration: "none", marginRight: "8px", display: "inline-block"
  },
  sectionOthers: { maxWidth: "1100px", margin: "40px auto", padding: "0 20px" },
  othersTitle: { textAlign: "center", color: "#1f3c88", marginBottom: "30px" },
  scrollContainer: { display: "flex", gap: "20px", overflowX: "auto", padding: "20px 0" },
  cardSmall: {
    width: "180px", backgroundColor: "#fff", padding: "20px", borderRadius: "25px",
    textAlign: "center", boxShadow: "0 8px 20px rgba(0,0,0,0.06)", flexShrink: 0
  },
  smallImg: { width: "100px", height: "100px", borderRadius: "50%", objectFit: "cover", marginBottom: "15px", border: "3px solid #f7d046" },
  smallName: { fontSize: "15px", color: "#1f3c88", margin: 0 },
  linkNoLine: { textDecoration: "none" }
};