import { AppShell } from "@/components/dashboard/AppShell";
import { getAdminLinkRequests } from "@/lib/db";
import { updateLinkRequestStatus } from "@/lib/actions";
import { formatDateTime } from "@/lib/utils";

const statusLabel: Record<string, string> = {
  pending: "بانتظار المراجعة",
  active: "نشط",
  paused: "متوقف مؤقتًا",
  stopped: "منتهي"
};

const statusTone: Record<string, string> = {
  pending: "bg-white/10 text-white/70",
  active: "bg-neon/10 text-neon",
  paused: "bg-white/10 text-white/55",
  stopped: "bg-danger/10 text-danger"
};

export default async function AdminLinkRequestsPage() {
  const requests = await getAdminLinkRequests();

  return (
    <AppShell title="طلبات الربط" mode="admin">
      <section className="glass overflow-x-auto rounded-xl p-6">
        <h2 className="text-xl font-black">طلبات ربط الاستراتيجيات ({requests.length})</h2>
        {requests.length ? (
          <table className="mt-5 w-full min-w-[860px] text-sm">
            <thead className="text-white/55">
              <tr className="border-b border-white/10 text-right">
                {["العميل", "الاستراتيجية", "الحساب", "المخاطرة", "الحالة", "تاريخ الطلب", "إجراءات"].map((head) => (
                  <th key={head} className="py-3">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id} className="border-b border-white/5">
                  <td className="py-3 font-black">{req.clientName}</td>
                  <td>{req.strategyName}</td>
                  <td className="text-xs text-white/60">{req.accountLabel}</td>
                  <td>{req.riskPercent}%</td>
                  <td>
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${statusTone[req.status]}`}>{statusLabel[req.status]}</span>
                  </td>
                  <td className="text-white/55">{formatDateTime(req.createdAt)}</td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      {req.status === "pending" ? (
                        <>
                          <form action={updateLinkRequestStatus}>
                            <input type="hidden" name="id" value={req.id} />
                            <input type="hidden" name="status" value="active" />
                            <button className="rounded-lg border border-neon/30 px-3 py-1.5 text-neon">قبول</button>
                          </form>
                          <form action={updateLinkRequestStatus}>
                            <input type="hidden" name="id" value={req.id} />
                            <input type="hidden" name="status" value="stopped" />
                            <button className="rounded-lg border border-danger/30 px-3 py-1.5 text-danger">رفض</button>
                          </form>
                        </>
                      ) : null}
                      {req.status === "active" ? (
                        <form action={updateLinkRequestStatus}>
                          <input type="hidden" name="id" value={req.id} />
                          <input type="hidden" name="status" value="paused" />
                          <button className="rounded-lg border border-white/15 px-3 py-1.5 text-white/65">إيقاف مؤقت</button>
                        </form>
                      ) : null}
                      {req.status === "paused" ? (
                        <form action={updateLinkRequestStatus}>
                          <input type="hidden" name="id" value={req.id} />
                          <input type="hidden" name="status" value="active" />
                          <button className="rounded-lg border border-neon/30 px-3 py-1.5 text-neon">استئناف</button>
                        </form>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-5 text-white/60">لا توجد طلبات ربط بعد.</p>
        )}
      </section>
    </AppShell>
  );
}
