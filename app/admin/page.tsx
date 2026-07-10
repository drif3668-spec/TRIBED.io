import { Activity, CreditCard, Star, TrendingUp, Users } from "lucide-react";
import { AppShell } from "@/components/dashboard/AppShell";
import { StatCard } from "@/components/dashboard/StatCard";

export default function AdminPage() {
  return (
    <AppShell title="لوحة الأدمن" mode="admin">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="المستخدمون" value="25,000+" icon={Users} />
        <StatCard label="الاستراتيجيات" value="20+" icon={TrendingUp} />
        <StatCard label="الباقات" value="5" icon={CreditCard} />
        <StatCard label="التقييمات" value="4.9/5" icon={Star} />
        <StatCard label="طلبات اليوم" value="18" icon={Activity} />
      </div>
      <section className="glass mt-6 rounded-xl p-6">
        <h2 className="text-xl font-black">مركز التحكم</h2>
        <p className="mt-2 text-white/62">استخدم القائمة لإدارة الاستراتيجيات، الباقات، التقييمات، وطلبات الربط. كل عملية تعديل تُسجل في سجل نشاط الأدمن.</p>
      </section>
    </AppShell>
  );
}
