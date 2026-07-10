import { Activity, BarChart3, CircleDollarSign, Gauge, TrendingDown, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/dashboard/AppShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { getClientDashboardSummary } from "@/lib/db";
import { formatMoney } from "@/lib/utils";

export default async function DashboardPage() {
  const userId = process.env.TRIBED_DEMO_USER_ID ?? "00000000-0000-0000-0000-000000000001";
  const summary = await getClientDashboardSummary(userId);
  const maxBar = Math.max(...summary.bars, 1);

  return (
    <AppShell title="لوحة العميل">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="الرصيد الحالي" value={formatMoney(summary.balance)} icon={CircleDollarSign} />
        <StatCard label="الربح الكلي" value={formatMoney(summary.totalProfit)} icon={TrendingUp} />
        <StatCard label="ربح اليوم" value={formatMoney(summary.todayProfit)} icon={Activity} />
        <StatCard label="نسبة المخاطرة" value={`${summary.riskPercent.toFixed(1)}%`} icon={Gauge} tone="white" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <section className="glass rounded-xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black">رسم الأرباح</h2>
            <div className="flex flex-wrap gap-2 text-xs">
              {["اليوم", "أمس", "7 أيام", "30 يومًا", "الكل", "تاريخ مخصص"].map((filter) => (
                <button key={filter} className="rounded-lg border border-white/10 px-3 py-1.5 text-white/65 hover:border-neon hover:text-neon">{filter}</button>
              ))}
            </div>
          </div>
          <div className="mt-8 flex h-72 items-end gap-3">
            {summary.bars.map((bar, index) => (
              <div key={index} className="flex-1 rounded-t-lg bg-gradient-to-t from-neon/20 to-neon" style={{ height: `${Math.max(14, (bar / maxBar) * 260)}px` }} />
            ))}
          </div>
        </section>
        <section className="glass rounded-xl p-6">
          <h2 className="text-xl font-black">تحليل الأداء</h2>
          <div className="mx-auto mt-8 grid size-52 place-items-center rounded-full border-[22px] border-neon/80 border-l-danger/80 border-b-white/15">
            <div className="text-center">
              <p className="text-3xl font-black text-neon">{summary.winRate}%</p>
              <p className="text-sm text-white/55">ربح</p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 text-sm text-white/70">
            <p className="flex items-center gap-2"><TrendingUp size={16} className="text-neon" /> نسبة الربح: {summary.winRate}%</p>
            <p className="flex items-center gap-2"><TrendingDown size={16} className="text-danger" /> نسبة الخسارة: {summary.lossRate}%</p>
            <p className="flex items-center gap-2"><BarChart3 size={16} className="text-white" /> الصفقات المفتوحة: {summary.openTrades}</p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
