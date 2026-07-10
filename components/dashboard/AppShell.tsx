import Link from "next/link";
import type { ReactNode } from "react";
import {
  Bell,
  BarChart3,
  CreditCard,
  Headphones,
  Home,
  Link2,
  LogOut,
  Settings,
  Shield,
  Sparkles,
  TrendingUp,
  Users
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type ShellLink = [string, string, LucideIcon];

const clientLinks: ShellLink[] = [
  ["الرئيسية", "/dashboard", Home],
  ["حساباتي", "/dashboard/accounts", Users],
  ["نظام الربط", "/dashboard/linking", Link2],
  ["الاستراتيجيات", "/dashboard/strategies", TrendingUp],
  ["الصفقات", "/dashboard/trades", BarChart3],
  ["التحليلات", "/dashboard/analytics", BarChart3],
  ["اشتراكاتي", "/dashboard/subscriptions", CreditCard],
  ["الإشعارات", "/dashboard/notifications", Bell],
  ["الإعدادات", "/dashboard/settings", Settings],
  ["الدعم", "/dashboard/support", Headphones]
];

const adminLinks: ShellLink[] = [
  ["نظرة عامة", "/admin", Home],
  ["المستخدمون", "/admin/users", Users],
  ["حسابات التداول", "/admin/trading-accounts", Link2],
  ["طلبات الربط", "/admin/link-requests", Shield],
  ["الاستراتيجيات", "/admin/strategies", TrendingUp],
  ["الباقات", "/admin/plans", CreditCard],
  ["التقييمات", "/admin/reviews", Sparkles],
  ["الصفقات", "/admin/trades", BarChart3],
  ["سجل النشاط", "/admin/activity", Bell]
];

export function AppShell({
  children,
  mode = "client",
  title
}: {
  children: ReactNode;
  mode?: "client" | "admin";
  title: string;
}) {
  const links = mode === "admin" ? adminLinks : clientLinks;
  return (
    <main className="min-h-screen bg-ink/35">
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-72 border-l border-white/10 bg-[#050b14]/90 p-5 backdrop-blur-xl lg:block">
        <Link href="/" className="text-2xl font-black">TRIBED<span className="text-neon">.io</span></Link>
        <nav className="mt-8 grid gap-1">
          {links.map(([label, href, Icon]) => (
            <Link key={href} href={href} className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-bold text-white/68 transition hover:bg-white/[0.06] hover:text-neon">
              <Icon size={18} />
              {label}
            </Link>
          ))}
          <Link href="/" className="mt-4 flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-bold text-white/50 hover:text-danger">
            <LogOut size={18} />
            تسجيل الخروج
          </Link>
        </nav>
      </aside>
      <section className="lg:pr-72">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-ink/65 backdrop-blur-xl">
          <div className="flex min-h-16 items-center justify-between px-4 lg:px-8">
            <h1 className="text-xl font-black">{title}</h1>
            <span className="rounded-full border border-neon/25 bg-neon/10 px-3 py-1 text-xs font-black text-neon">
              {mode === "admin" ? "Admin" : "Client"}
            </span>
          </div>
        </header>
        <div className="p-4 lg:p-8">{children}</div>
      </section>
    </main>
  );
}
