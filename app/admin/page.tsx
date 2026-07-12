import { Activity, CreditCard, Star, TrendingUp, Users } from "lucide-react";
import { AppShell } from "@/components/dashboard/AppShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { getAdminOverviewStats } from "@/lib/db";

export default async function AdminPage() {
  const stats = await getAdminOverviewStats();

  return (
    <AppShell title="لوحة الأدمن" mode="admin">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="المستخدمون" value={stats.usersCount.toLocaleString("en-US")} icon={Users} />
        <StatCard label="الاستراتيجيات النشطة" value={stats.activeStrategiesCount.toLocaleString("en-US")} icon={TrendingUp} />
        <StatCard label="الباقات الفعالة" value={stats.activePlansCount.toLocaleString("en-US")} icon={CreditCard} />
        <StatCard label="متوسط التقييم" value={stats.averageRating ? `${stats.averageRating}/5` : "-"} icon={Star} />
        <StatCard label="طلبات اليوم" value={stats.pendingRequestsToday.toLocaleString("en-US")} icon={Activity} />
      </div>
      <section className="glass mt-6 rounded-xl p-6">
        <h2 className="text-xl font-black">مركز التحكم</h2>
        <p className="mt-2 text-white/62">استخدم القائمة لإدارة الاستراتيجيات، الباقات، التقييمات، وطلبات الربط. كل عملية تعديل تُسجل في سجل نشاط الأدمن.</p>
      </section>
    </AppShell>
  );
}
