import { createTradingAccount } from "@/lib/actions";
import { AppShell } from "@/components/dashboard/AppShell";

export default function LinkingPage() {
  return (
    <AppShell title="نظام الربط">
      <div className="grid gap-6 xl:grid-cols-[0.75fr_1.25fr]">
        <section className="glass rounded-xl p-6">
          <h2 className="text-xl font-black">اختر المنصة</h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button className="neon-border rounded-xl bg-neon/10 p-6 text-2xl font-black text-neon">MT4</button>
            <button className="rounded-xl border border-white/10 bg-white/[0.04] p-6 text-2xl font-black">MT5</button>
          </div>
          <p className="mt-5 text-sm leading-7 text-white/62">
            استخدم Investor Password أو Read-only Password فقط. لا تدخل كلمة مرور الحساب الرئيسية.
          </p>
        </section>
        <form action={createTradingAccount} className="glass rounded-xl p-6">
          <h2 className="text-xl font-black">استمارة ربط الحساب</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <select name="platform" className="rounded-lg border border-white/10 bg-black/30 px-4 py-3"><option>MT4</option><option>MT5</option></select>
            <input name="brokerName" className="rounded-lg border border-white/10 bg-black/30 px-4 py-3" placeholder="اسم الوسيط" required />
            <input name="accountId" className="rounded-lg border border-white/10 bg-black/30 px-4 py-3" placeholder="رقم حساب التداول" required />
            <input name="leverage" className="rounded-lg border border-white/10 bg-black/30 px-4 py-3" placeholder="الرافعة المالية مثال 1:500" required />
            <input name="investorPassword" type="password" className="rounded-lg border border-white/10 bg-black/30 px-4 py-3" placeholder="Investor Password" required />
            <input name="balance" type="number" className="rounded-lg border border-white/10 bg-black/30 px-4 py-3" placeholder="رصيد الحساب" required />
            <select name="accountType" className="rounded-lg border border-white/10 bg-black/30 px-4 py-3"><option>Demo</option><option>Live</option></select>
          </div>
          <button className="btn-primary mt-5">ربط الحساب</button>
        </form>
      </div>
    </AppShell>
  );
}
