import { AppShell } from "@/components/dashboard/AppShell";

export default function AnalyticsPage() {
  return (
    <AppShell title="التحليلات">
      <section className="glass rounded-xl p-6">
        <h2 className="text-xl font-black">تحليلات الأداء</h2>
        <p className="mt-2 text-white/62">هذه الصفحة مهيأة لرسوم الأرباح، الخسائر، الصفقات المفتوحة والمغلقة، ومستوى المخاطرة مع فلترة زمنية.</p>
      </section>
    </AppShell>
  );
}
