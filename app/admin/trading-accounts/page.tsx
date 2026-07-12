import { AppShell } from "@/components/dashboard/AppShell";
import { getAdminTradingAccounts } from "@/lib/db";
import { updateTradingAccountStatus } from "@/lib/actions";
import { formatDateTime } from "@/lib/utils";

const statusLabel: Record<string, string> = {
  pending: "بانتظار المراجعة",
  active: "نشط",
  rejected: "مرفوض",
  stopped: "موقوف"
};

const statusTone: Record<string, string> = {
  pending: "bg-white/10 text-white/70",
  active: "bg-neon/10 text-neon",
  rejected: "bg-danger/10 text-danger",
  stopped: "bg-white/10 text-white/50"
};

export default async function AdminTradingAccountsPage() {
  const accounts = await getAdminTradingAccounts();

  return (
    <AppShell title="حسابات التداول" mode="admin">
      <section className="glass overflow-x-auto rounded-xl p-6">
        <h2 className="text-xl font-black">كل حسابات التداول ({accounts.length})</h2>
        {accounts.length ? (
          <table className="mt-5 w-full min-w-[960px] text-sm">
            <thead className="text-white/55">
              <tr className="border-b border-white/10 text-right">
                {["العميل", "المنصة", "الوسيط", "الحساب", "الرافعة", "الرصيد", "النوع", "الحالة", "تاريخ الطلب", "إجراءات"].map((head) => (
                  <th key={head} className="py-3">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <tr key={account.id} className="border-b border-white/5">
                  <td className="py-3">
                    <p className="font-black">{account.clientName}</p>
                    <p className="text-xs text-white/45">{account.clientEmail}</p>
                  </td>
                  <td>{account.platform}</td>
                  <td>{account.brokerName}</td>
                  <td className="font-mono text-xs">{account.accountIdMasked}</td>
                  <td>{account.leverage}</td>
                  <td>${account.balance.toLocaleString("en-US")}</td>
                  <td>{account.accountType}</td>
                  <td>
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${statusTone[account.status]}`}>{statusLabel[account.status]}</span>
                  </td>
                  <td className="text-white/55">{formatDateTime(account.createdAt)}</td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      {account.status === "pending" ? (
                        <>
                          <form action={updateTradingAccountStatus}>
                            <input type="hidden" name="id" value={account.id} />
                            <input type="hidden" name="status" value="active" />
                            <button className="rounded-lg border border-neon/30 px-3 py-1.5 text-neon">قبول</button>
                          </form>
                          <form action={updateTradingAccountStatus}>
                            <input type="hidden" name="id" value={account.id} />
                            <input type="hidden" name="status" value="rejected" />
                            <button className="rounded-lg border border-danger/30 px-3 py-1.5 text-danger">رفض</button>
                          </form>
                        </>
                      ) : null}
                      {account.status === "active" ? (
                        <form action={updateTradingAccountStatus}>
                          <input type="hidden" name="id" value={account.id} />
                          <input type="hidden" name="status" value="stopped" />
                          <button className="rounded-lg border border-white/15 px-3 py-1.5 text-white/65">إيقاف</button>
                        </form>
                      ) : null}
                      {account.status === "stopped" ? (
                        <form action={updateTradingAccountStatus}>
                          <input type="hidden" name="id" value={account.id} />
                          <input type="hidden" name="status" value="active" />
                          <button className="rounded-lg border border-neon/30 px-3 py-1.5 text-neon">إعادة تفعيل</button>
                        </form>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-5 text-white/60">لا توجد حسابات تداول بعد.</p>
        )}
      </section>
    </AppShell>
  );
}
