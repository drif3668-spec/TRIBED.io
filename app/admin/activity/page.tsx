import { AppShell } from "@/components/dashboard/AppShell";
import { getAdminActivityLog } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";

const actionLabel: Record<string, string> = {
  create: "إنشاء",
  update: "تعديل",
  delete: "حذف",
  request: "طلب",
  request_link: "طلب ربط",
  close: "إغلاق",
  account_active: "تفعيل حساب",
  account_rejected: "رفض حساب",
  account_stopped: "إيقاف حساب",
  link_active: "تفعيل ربط",
  link_paused: "إيقاف ربط مؤقت",
  link_stopped: "إنهاء ربط"
};

export default async function AdminActivityPage() {
  const activity = await getAdminActivityLog();

  return (
    <AppShell title="سجل نشاط الأدمن" mode="admin">
      <section className="glass overflow-x-auto rounded-xl p-6">
        <h2 className="text-xl font-black">آخر العمليات ({activity.length})</h2>
        <p className="mt-2 text-sm text-white/55">كل عمليات الإضافة والتعديل والحذف والموافقات تُسجل هنا تلقائيًا من جدول admin_activity_log.</p>
        {activity.length ? (
          <table className="mt-5 w-full min-w-[720px] text-sm">
            <thead className="text-white/55">
              <tr className="border-b border-white/10 text-right">
                {["الفاعل", "العملية", "النوع", "المعرف", "الوقت"].map((head) => (
                  <th key={head} className="py-3">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activity.map((row) => (
                <tr key={row.id} className="border-b border-white/5">
                  <td className="py-3 font-bold">{row.actorEmail}</td>
                  <td>{actionLabel[row.action] ?? row.action}</td>
                  <td className="text-white/65">{row.entityType}</td>
                  <td className="font-mono text-xs text-white/45">{row.entityId ? `${row.entityId.slice(0, 8)}…` : "-"}</td>
                  <td className="text-white/55">{formatDateTime(row.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-5 text-white/60">لا يوجد نشاط مسجل بعد.</p>
        )}
      </section>
    </AppShell>
  );
}
