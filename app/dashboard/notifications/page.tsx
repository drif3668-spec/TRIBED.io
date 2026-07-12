import { Bell, CircleDollarSign, CreditCard, TrendingUp, Users } from "lucide-react";
import { AppShell } from "@/components/dashboard/AppShell";
import { getNotifications } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/actions";
import { formatDateTime } from "@/lib/utils";
import type { NotificationItem } from "@/lib/types";

const typeIcon: Record<NotificationItem["type"], typeof Bell> = {
  general: Bell,
  trade: TrendingUp,
  account: Users,
  subscription: CreditCard,
  strategy: CircleDollarSign
};

export default async function NotificationsPage() {
  const user = await requireUser();
  const notifications = await getNotifications(user.id);
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <AppShell title="الإشعارات">
      <section className="glass rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black">
            كل الإشعارات {unreadCount > 0 ? <span className="text-sm font-bold text-neon">({unreadCount} غير مقروء)</span> : null}
          </h2>
          {unreadCount > 0 ? (
            <form action={markAllNotificationsRead}>
              <button className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-white/65 hover:border-neon hover:text-neon">
                تعليم الكل كمقروء
              </button>
            </form>
          ) : null}
        </div>

        {notifications.length ? (
          <div className="mt-5 grid gap-3">
            {notifications.map((item) => {
              const Icon = typeIcon[item.type] ?? Bell;
              return (
                <article
                  key={item.id}
                  className={`flex items-start gap-4 rounded-xl border p-4 ${item.isRead ? "border-white/10 bg-black/10" : "border-neon/25 bg-neon/[0.04]"}`}
                >
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04]">
                    <Icon size={18} className={item.isRead ? "text-white/50" : "text-neon"} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold">{item.title}</h3>
                      <span className="text-xs text-white/45">{formatDateTime(item.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-white/62">{item.body}</p>
                  </div>
                  {!item.isRead ? (
                    <form action={markNotificationRead}>
                      <input type="hidden" name="id" value={item.id} />
                      <button className="shrink-0 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white/60 hover:border-neon hover:text-neon">
                        تعليم كمقروء
                      </button>
                    </form>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <p className="mt-5 text-white/60">لا توجد إشعارات جديدة.</p>
        )}
      </section>
    </AppShell>
  );
}
