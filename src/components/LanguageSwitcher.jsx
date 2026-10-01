"use client";

import { usePathname, useRouter } from "next/navigation";

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const router = useRouter();

  const currentLocale = pathname.split("/")[1];
  const otherLocale = currentLocale === "th" ? "en" : "th";

  const switchLanguage = () => {
    const newPath = pathname.replace(`/${currentLocale}`, `/${otherLocale}`);
    router.push(newPath);
  };

  return (
    <button
      onClick={switchLanguage}
      className="px-4 py-2 rounded-full text-xs font-black uppercase
                 bg-yellow-400 text-slate-900 hover:bg-yellow-300
                 transition-all shadow-md active:scale-95"
    >
      {otherLocale === "th" ? "TH 🇹🇭" : "EN 🇬🇧"}
    </button>
  );
}
