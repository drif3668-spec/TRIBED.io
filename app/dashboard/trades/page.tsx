import { AppShell } from "@/components/dashboard/AppShell";

export default function TradesPage() {
  return (
    <AppShell title="الصفقات">
      <section className="glass rounded-xl p-6">
        <h2 className="text-xl font-black">الصفقات</h2>
        <p className="mt-2 text-white/62">ستظهر الصفقات التي ينشئها الأدمن للحسابات المرتبطة هنا مباشرة، مع حالة مفتوحة أو مغلقة أو رابحة أو خاسرة.</p>
      </section>
    </AppShell>
  );
}
