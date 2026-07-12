import { AppShell } from "@/components/dashboard/AppShell";
import { getUserTrades } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";

const statusLabel: Record<string, string> = {
  open: "مفتوحة",
  closed: "مغلقة",
  won: "رابحة",
  lost: "خاسرة"
};

const statusTone: Record<string, string> = {
  open: "text-white",
  closed: "text-white/60",
  won: "text-neon",
  lost: "text-danger"
};

export default async function TradesPage() {
  const user = await requireUser();
  const trades = await getUserTrades(user.id);

  return (
    <AppShell title="الصفقات">
      <section className="glass overflow-x-auto rounded-xl p-6">
        <h2 className="text-xl font-black">سجل الصفقات</h2>
        <p className="mt-2 text-white/62">الصفقات التي ينشئها فريق التداول لحساباتك المرتبطة تظهر هنا مباشرة فور فتحها أو إغلاقها.</p>

        {trades.length ? (
          <table className="mt-5 w-full min-w-[820px] text-sm">
            <thead className="text-white/55">
              <tr className="border-b border-white/10 text-right">
                {["الرمز", "الاتجاه", "الدخول", "الحجم", "المخاطرة", "الاستراتيجية", "الحالة", "النتيجة", "وقت الفتح"].map((head) => (
                  <th key={head} className="py-3">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {trades.map((trade) => (
                <tr key={trade.id} className="border-b border-white/5">
                  <td className="py-3 font-black">{trade.symbol}</td>
                  <td className={trade.side === "Buy" ? "text-neon" : "text-danger"}>{trade.side === "Buy" ? "شراء" : "بيع"}</td>
                  <td>{trade.entryPrice}</td>
                  <td>{trade.lotSize}</td>
                  <td>{trade.riskPercent}%</td>
                  <td>{trade.strategyName ?? "-"}</td>
                  <td className={statusTone[trade.status]}>{statusLabel[trade.status]}</td>
                  <td className={trade.resultAmount !== null ? (trade.resultAmount >= 0 ? "text-neon" : "text-danger") : "text-white/40"}>
                    {trade.resultAmount !== null ? `$${trade.resultAmount.toFixed(2)}` : "-"}
                  </td>
                  <td className="text-white/55">{formatDateTime(trade.openedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-5 text-white/60">لا توجد صفقات بعد.</p>
        )}
      </section>
    </AppShell>
  );
}
