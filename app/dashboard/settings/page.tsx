import { AppShell } from "@/components/dashboard/AppShell";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/utils";

async function getProfile(userId: string) {
  if (!sql) return null;
  try {
    const rows = await sql`select created_at, trial_started_at, trial_ends_at from users where id = ${userId} limit 1`;
    return rows[0] ?? null;
  } catch (error) {
    console.error("SettingsPage: failed to load profile:", error instanceof Error ? error.message : error);
    return null;
  }
}

export default async function SettingsPage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);

  return (
    <AppShell title="الإعدادات">
      <section className="glass rounded-xl p-6">
        <h2 className="text-xl font-black">بيانات الحساب</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="text-xs text-white/45">الاسم الكامل</p>
            <p className="mt-1 font-bold">{user.name}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="text-xs text-white/45">البريد الإلكتروني</p>
            <p className="mt-1 font-bold">{user.email}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="text-xs text-white/45">نوع الحساب</p>
            <p className="mt-1 font-bold">{user.role === "admin" ? "مدير" : "عميل"}</p>
          </div>
          {profile ? (
            <>
              <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                <p className="text-xs text-white/45">عضو منذ</p>
                <p className="mt-1 font-bold">{formatDate(String(profile.created_at))}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                <p className="text-xs text-white/45">نهاية التجربة المجانية</p>
                <p className="mt-1 font-bold">{formatDate(String(profile.trial_ends_at))}</p>
              </div>
            </>
          ) : null}
        </div>
        <p className="mt-6 text-sm text-white/55">تعديل كلمة المرور والتحقق بخطوتين قيد التطوير حاليًا.</p>
      </section>
    </AppShell>
  );
}
