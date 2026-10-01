import Image from "next/image";
import Pic1 from "@/images/01.jpg";

export default function PinkBox() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100">
      {/* --- นี่คือ Div ที่คุณต้องการ --- */}
      <div className="w-full max-w-md p-12 bg-[#020617] rounded-3xl shadow-2xl border border-white/5 flex flex-col items-center justify-center gap-4">
        
        <h2 className="text-2xl font-bold text-white tracking-tight">
          I&apos;m <span className="text-blue-500">Component</span>
        </h2>

        <Image
          src={Pic1}
          alt="example image"
          width={300}
          height={200}
          className="rounded-xl"
        />

      </div>
      {/* --------------------------- */}
    </div>
  );
}
