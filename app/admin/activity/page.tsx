import { AppShell } from "@/components/dashboard/AppShell";

export default function AdminActivityPage() {
  return <AppShell title="سجل نشاط الأدمن" mode="admin"><div className="glass rounded-xl p-6 text-white/65">كل عمليات الإضافة والتعديل والحذف تُسجل في جدول admin_activity_log.</div></AppShell>;
}
