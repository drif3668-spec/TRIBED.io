import { AppShell } from "@/components/dashboard/AppShell";
import { getTradingAccounts } from "@/lib/db";

export default async function AccountsPage() {
  const userId = process.env.TRIBED_DEMO_USER_ID ?? "00000000-0000-0000-0000-000000000001";
  const accounts = await getTradingAccounts(userId);
  return (
    <AppShell title="حساباتي">
      <section className="glass rounded-xl p-6">
        <h2 className="text-xl font-black">الحسابات المرتبطة</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {accounts.length ? accounts.map((account) => (
            <article key={account.id} className="rounded-xl border border-white/10 bg-black/20 p-5">
              <h3 className="font-black">{account.platform} · {account.brokerName}</h3>
              <p className="mt-2 text-sm text-white/55">{account.accountType} · {account.accountIdMasked}</p>
              <p className="mt-3 text-neon">${account.balance.toLocaleString("en-US")}</p>
              <span className="mt-3 inline-block rounded-full bg-neon/10 px-3 py-1 text-xs font-black text-neon">{account.status}</span>
            </article>
          )) : <p className="text-white/60">لا توجد حسابات بعد. ابدأ من صفحة نظام الربط.</p>}
        </div>
      </section>
    </AppShell>
  );
}
