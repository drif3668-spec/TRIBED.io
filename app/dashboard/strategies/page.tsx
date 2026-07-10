import { AppShell } from "@/components/dashboard/AppShell";
import { getStrategies, getTradingAccounts } from "@/lib/db";
import { requestStrategyLink } from "@/lib/actions";
import { riskLabel } from "@/lib/utils";

export default async function ClientStrategiesPage() {
  const userId = process.env.TRIBED_DEMO_USER_ID ?? "00000000-0000-0000-0000-000000000001";
  const [strategies, accounts] = await Promise.all([getStrategies(), getTradingAccounts(userId)]);

  return (
    <AppShell title="الاستراتيجيات">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {strategies.map((strategy) => (
          <article key={strategy.id} className="glass rounded-xl p-5">
            <h2 className="text-xl font-black">{strategy.name}</h2>
            <p className="mt-2 text-sm leading-7 text-white/62">{strategy.description}</p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <span className="rounded-lg bg-black/20 p-3">الأداء <b className="block text-neon">+{strategy.monthlyReturn}%</b></span>
              <span className="rounded-lg bg-black/20 p-3">النجاح <b className="block text-neon">{strategy.successRate}%</b></span>
              <span className="rounded-lg bg-black/20 p-3">الناسخين <b className="block">{strategy.copiers}</b></span>
              <span className="rounded-lg bg-black/20 p-3">المخاطرة <b className="block">{riskLabel(strategy.riskLevel)}</b></span>
            </div>
            <form action={requestStrategyLink} className="mt-4 grid gap-3">
              <input type="hidden" name="strategyId" value={strategy.id} />
              <select name="accountId" className="rounded-lg border border-white/10 bg-black/30 px-4 py-3" required>
                <option value="">اختر حساب تداول نشط</option>
                {accounts.filter((account) => account.status === "active").map((account) => (
                  <option key={account.id} value={account.id}>{account.platform} · {account.brokerName} · {account.accountIdMasked}</option>
                ))}
              </select>
              <button className="btn-primary">ربط الاستراتيجية</button>
            </form>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
