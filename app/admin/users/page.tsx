import { AppShell } from "@/components/dashboard/AppShell";
import { getAdminUsers } from "@/lib/db";
import { formatDate } from "@/lib/utils";

const statusLabel: Record<string, string> = {
  trial: "تجربة",
  active: "نشط",
  expired: "منتهي",
  needs_upgrade: "يتطلب ترقية"
};

export default async function AdminUsersPage() {
  const users = await getAdminUsers();

  return (
    <AppShell title="المستخدمون" mode="admin">
      <section className="glass overflow-x-auto rounded-xl p-6">
        <h2 className="text-xl font-black">كل المستخدمين ({users.length})</h2>
        {users.length ? (
          <table className="mt-5 w-full min-w-[860px] text-sm">
            <thead className="text-white/55">
              <tr className="border-b border-white/10 text-right">
                {["الاسم", "البريد الإلكتروني", "الصلاحية", "الباقة", "حالة الاشتراك", "الحسابات", "تاريخ الانضمام"].map((head) => (
                  <th key={head} className="py-3">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((row) => (
                <tr key={row.id} className="border-b border-white/5">
                  <td className="py-3 font-black">{row.name}</td>
                  <td className="text-white/70">{row.email}</td>
                  <td>
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${row.role === "admin" ? "bg-neon/10 text-neon" : "bg-white/10 text-white/70"}`}>
                      {row.role === "admin" ? "مدير" : "عميل"}
                    </span>
                  </td>
                  <td>{row.planName ?? "-"}</td>
                  <td>{row.subscriptionStatus ? statusLabel[row.subscriptionStatus] ?? row.subscriptionStatus : "-"}</td>
                  <td>{row.accountsCount}</td>
                  <td className="text-white/55">{formatDate(row.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-5 text-white/60">لا يوجد مستخدمون بعد.</p>
        )}
      </section>
    </AppShell>
  );
}
