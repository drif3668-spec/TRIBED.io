import { AppShell } from "@/components/dashboard/AppShell";
import { getActiveTradingAccountsForAdmin, getAdminTrades, getStrategies } from "@/lib/db";
import { closeTrade, createTrade } from "@/lib/actions";
import { formatDateTime } from "@/lib/utils";

const statusLabel: Record<string, string> = {
  open: "مفتوحة",
  closed: "مغلقة",
  won: "رابحة",
  lost: "خاسرة"
};

const statusTone: Record<string, string> = {
  open: "bg-white/10 text-white",
  closed: "bg-white/10 text-white/60",
  won: "bg-neon/10 text-neon",
  lost: "bg-danger/10 text-danger"
};

export default async function AdminTradesPage() {
  const [accounts, strategies, trades] = await Promise.all([
    getActiveTradingAccountsForAdmin(),
    getStrategies({ includeInactive: true }),
    getAdminTrades()
  ]);

  return (
    <AppShell title="إدارة الصفقات" mode="admin">
      <section className="glass rounded-xl p-6">
        <h2 className="text-xl font-black">فتح صفقة جديدة</h2>
        {accounts.length ? (
          <form action={createTrade} className="mt-5 grid gap-3 md:grid-cols-3">
            <select name="accountId" className="field" required defaultValue="">
              <option value="" disabled>اختر حساب العميل</option>
              {accounts.map((account) => (
                <option key={account.accountId} value={account.accountId}>{account.label}</option>
              ))}
            </select>
            <select name="strategyId" className="field" defaultValue="">
              <option value="">بدون استراتيجية محددة</option>
              {strategies.map((strategy) => (
                <option key={strategy.id} value={strategy.id}>{strategy.name}</option>
              ))}
            </select>
            <select name="side" className="field" required defaultValue="Buy">
              <option value="Buy">شراء</option>
              <option value="Sell">بيع</option>
            </select>
            <input name="symbol" className="field" placeholder="الرمز مثال XAUUSD" required />
            <input name="entryPrice" type="number" step="0.00001" className="field" placeholder="سعر الدخول" required />
            <input name="lotSize" type="number" step="0.01" className="field" placeholder="حجم اللوت" required />
            <input name="stopLoss" type="number" step="0.00001" className="field" placeholder="وقف الخسارة (اختياري)" />
            <input name="takeProfit" type="number" step="0.00001" className="field" placeholder="جني الأرباح (اختياري)" />
            <input name="riskPercent" type="number" step="0.1" className="field" placeholder="نسبة المخاطرة %" required />
            <button className="btn-primary md:col-span-3">فتح الصفقة</button>
          </form>
        ) : (
          <p className="mt-5 text-white/60">لا توجد حسابات نشطة بعد لفتح صفقات عليها.</p>
        )}
      </section>

      <section className="glass mt-6 overflow-x-auto rounded-xl p-6">
        <h2 className="text-xl font-black">الصفقات الأخيرة ({trades.length})</h2>
        {trades.length ? (
          <table className="mt-5 w-full min-w-[980px] text-sm">
            <thead className="text-white/55">
              <tr className="border-b border-white/10 text-right">
                {["العميل", "الحساب", "الرمز", "الاتجاه", "الدخول", "الحجم", "الحالة", "النتيجة", "وقت الفتح", "إجراءات"].map((head) => (
                  <th key={head} className="py-3">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {trades.map((trade) => (
                <tr key={trade.id} className="border-b border-white/5">
                  <td className="py-3 font-black">{trade.clientName ?? "-"}</td>
                  <td className="text-xs text-white/60">{trade.accountLabel ?? "-"}</td>
                  <td>{trade.symbol}</td>
                  <td className={trade.side === "Buy" ? "text-neon" : "text-danger"}>{trade.side === "Buy" ? "شراء" : "بيع"}</td>
                  <td>{trade.entryPrice}</td>
                  <td>{trade.lotSize}</td>
                  <td>
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${statusTone[trade.status]}`}>{statusLabel[trade.status]}</span>
                  </td>
                  <td className={trade.resultAmount !== null ? (trade.resultAmount >= 0 ? "text-neon" : "text-danger") : "text-white/40"}>
                    {trade.resultAmount !== null ? `$${trade.resultAmount.toFixed(2)}` : "-"}
                  </td>
                  <td className="text-white/55">{formatDateTime(trade.openedAt)}</td>
                  <td>
                    {trade.status === "open" ? (
                      <div className="flex flex-wrap gap-2">
                        <form action={closeTrade} className="flex items-center gap-1">
                          <input type="hidden" name="id" value={trade.id} />
                          <input type="hidden" name="status" value="won" />
                          <input name="resultAmount" type="number" step="0.01" placeholder="الربح $" required className="w-24 rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-xs" />
                          <button className="rounded-lg border border-neon/30 px-2 py-1.5 text-xs text-neon">إغلاق رابحة</button>
                        </form>
                        <form action={closeTrade} className="flex items-center gap-1">
                          <input type="hidden" name="id" value={trade.id} />
                          <input type="hidden" name="status" value="lost" />
                          <input name="resultAmount" type="number" step="0.01" placeholder="الخسارة $" required className="w-24 rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-xs" />
                          <button className="rounded-lg border border-danger/30 px-2 py-1.5 text-xs text-danger">إغلاق خاسرة</button>
                        </form>
                      </div>
                    ) : (
                      <span className="text-xs text-white/40">{trade.closedAt ? formatDateTime(trade.closedAt) : "-"}</span>
                    )}
                  </td>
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
