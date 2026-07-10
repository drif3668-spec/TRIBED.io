import Link from "next/link";
import { Facebook, Instagram, Linkedin, Send, Youtube } from "lucide-react";

const groups = [
  { title: "روابط سريعة", links: ["الرئيسية", "كيف نعمل", "أفضل المتداولين", "الباقات", "التقييمات"] },
  { title: "خدماتنا", links: ["نسخ الصفقات", "إدارة المخاطر", "MT4 / MT5", "Demo", "الحسابات الممولة"] },
  { title: "الدعم", links: ["مركز المساعدة", "تذاكر الدعم", "تواصل معنا", "قواعد المنصة", "سياسة الخصوصية"] },
  { title: "الشركة", links: ["من نحن", "الشروط والأحكام", "الأسئلة الشائعة", "المدونة", "الشراكات"] }
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#050b14] py-10">
      <div className="section-shell grid gap-8 lg:grid-cols-[1.25fr_repeat(4,1fr)]">
        <div>
          <Link href="/" className="text-2xl font-black">TRIBED<span className="text-neon">.io</span></Link>
          <p className="mt-3 max-w-sm text-sm leading-7 text-white/62">
            منصة نسخ الصفقات الاحترافية الأولى في العالم العربي، مصممة لربط المستثمرين باستراتيجيات تداول مُدارة بوضوح.
          </p>
          <div className="mt-5 flex gap-2 text-white/75">
            {[Send, Youtube, Instagram, Linkedin, Facebook].map((Icon, index) => (
              <span key={index} className="grid size-9 place-items-center rounded-lg border border-white/10 bg-white/[0.04] hover:text-neon">
                <Icon size={17} />
              </span>
            ))}
          </div>
        </div>
        {groups.map((group) => (
          <div key={group.title}>
            <h3 className="font-black">{group.title}</h3>
            <div className="mt-3 grid gap-2 text-sm text-white/58">
              {group.links.map((link) => <a key={link} href="#" className="hover:text-neon">{link}</a>)}
            </div>
          </div>
        ))}
      </div>
      <div className="section-shell mt-8 border-t border-white/10 pt-5 text-center text-xs text-white/45">
        جميع الحقوق محفوظة © 2026 TRIBED.io
      </div>
    </footer>
  );
}
