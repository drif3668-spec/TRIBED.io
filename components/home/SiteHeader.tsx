"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppUser } from "@/lib/types";

const links = [
  ["الرئيسية", "#home"],
  ["كيف نعمل", "#how"],
  ["أفضل الاستراتيجيات", "#strategies"],
  ["الباقات", "#plans"],
  ["التقييمات", "#reviews"],
  ["الأسئلة الشائعة", "#faq"],
  ["الشركاء", "#partners"],
  ["تواصل معنا", "#contact"]
];

export function SiteHeader({ user }: { user?: AppUser | null }) {
  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-white/10 bg-ink/70 shadow-panel backdrop-blur-xl" : "bg-transparent"
      )}
    >
      <div className="section-shell flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-wide" aria-label="TRIBED.io">
          <span className="grid size-9 place-items-center rounded-lg border border-neon/35 bg-neon/10 text-neon shadow-glow">
            <Sparkles size={19} />
          </span>
          <span>TRIBED<span className="text-neon">.io</span></span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-white/80 lg:flex">
          {links.map(([label, href], index) => (
            <a
              key={href}
              href={href}
              className={cn(
                "relative transition hover:text-white",
                index === 0 && "text-white after:absolute after:-bottom-2 after:right-0 after:h-0.5 after:w-full after:bg-neon"
              )}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <Link className="btn-primary px-4 py-2" href={dashboardHref}>{user.role === "admin" ? "لوحة الأدمن" : "لوحة التحكم"}</Link>
          ) : (
            <>
              <Link className="btn-ghost px-4 py-2" href="/login">تسجيل دخول</Link>
              <Link className="btn-primary px-4 py-2" href="/register">إنشاء حساب</Link>
            </>
          )}
        </div>

        <button className="btn-ghost px-3 py-2 lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="فتح القائمة">
          <Menu size={20} />
        </button>
      </div>

      {open ? (
        <div className="mx-4 mb-4 rounded-xl border border-white/10 bg-ink/95 p-4 shadow-panel backdrop-blur-xl lg:hidden">
          <div className="grid gap-3 text-sm font-semibold text-white/80">
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-white/10">
                {label}
              </a>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-2">
              {user ? (
                <Link className="btn-primary col-span-2 py-2" href={dashboardHref}>{user.role === "admin" ? "لوحة الأدمن" : "لوحة التحكم"}</Link>
              ) : (
                <>
                  <Link className="btn-ghost py-2" href="/login">دخول</Link>
                  <Link className="btn-primary py-2" href="/register">حساب</Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
