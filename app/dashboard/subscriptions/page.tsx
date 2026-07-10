import { AppShell } from "@/components/dashboard/AppShell";

export default function SubscriptionsPage() {
  return (
    <AppShell title="اشتراكاتي">
      <section className="glass rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black">تجربة مجانية</h2>
            <p className="mt-2 text-white/62">حالة الاشتراك: <span className="text-neon">نشط</span></p>
          </div>
          <span className="rounded-full border border-neon/25 bg-neon/10 px-4 py-2 text-sm font-black text-neon">14 يومًا</span>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          {[
            ["الأيام", "13"],
            ["الساعات", "22"],
            ["الدقائق", "18"],
            ["الثواني", "44"]
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-white/10 bg-black/20 p-6 text-center">
              <p className="text-4xl font-black text-neon">{value}</p>
              <p className="mt-2 text-sm text-white/55">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-white/55">عند انتهاء الفترة التجريبية ستظهر الباقات المتاحة. الدفع حاليًا قيد التطوير.</p>
      </section>
    </AppShell>
  );
}
