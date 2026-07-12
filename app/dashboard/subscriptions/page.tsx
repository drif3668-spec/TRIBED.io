import { AppShell } from "@/components/dashboard/AppShell";
import { getPlans, getUserSubscription } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

const statusLabel: Record<string, string> = {
  trial: "تجربة مجانية",
  active: "نشط",
  expired: "منتهي",
  needs_upgrade: "يتطلب ترقية"
};

function remaining(endIso: string) {
  const diffMs = new Date(endIso).getTime() - Date.now();
  if (diffMs <= 0) return { days: 0, hours: 0, minutes: 0 };
  const totalMinutes = Math.floor(diffMs / 60000);
  return {
    days: Math.floor(totalMinutes / (60 * 24)),
    hours: Math.floor((totalMinutes % (60 * 24)) / 60),
    minutes: totalMinutes % 60
  };
}

export default async function SubscriptionsPage() {
  const user = await requireUser();
  const [subscription, plans] = await Promise.all([getUserSubscription(user.id), getPlans()]);

  const referenceEnd = subscription?.status === "trial" ? subscription.trialEndsAt : subscription?.endsAt;
  const time = referenceEnd ? remaining(referenceEnd) : null;

  return (
    <AppShell title="اشتراكاتي">
      <section className="glass rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black">{subscription?.planName ?? "بدون باقة"}</h2>
            <p className="mt-2 text-white/62">
              حالة الاشتراك: <span className="text-neon">{statusLabel[subscription?.status ?? ""] ?? "غير معروف"}</span>
            </p>
          </div>
          {subscription?.status === "trial" && time ? (
            <span className="rounded-full border border-neon/25 bg-neon/10 px-4 py-2 text-sm font-black text-neon">{time.days} يومًا متبقي</span>
          ) : null}
        </div>

        {time ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ["الأيام", time.days],
              ["الساعات", time.hours],
              ["الدقائق", time.minutes]
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-xl border border-white/10 bg-black/20 p-6 text-center">
                <p className="text-4xl font-black text-neon">{value}</p>
                <p className="mt-2 text-sm text-white/55">{label}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-8 text-white/60">لا يوجد اشتراك نشط حاليًا.</p>
        )}

        <p className="mt-6 text-sm text-white/55">
          {subscription?.startsAt ? `تاريخ بدء الاشتراك: ${formatDate(subscription.startsAt)}. ` : ""}
          عند انتهاء الفترة التجريبية ستحتاج لاختيار إحدى الباقات أدناه للاستمرار.
        </p>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {plans.map((plan) => (
          <article key={plan.id} className={`glass rounded-xl p-5 ${plan.isPopular ? "neon-border" : ""}`}>
            <h3 className="text-lg font-black">{plan.name}</h3>
            <p className="mt-2 text-2xl font-black text-neon">${plan.priceUsd}<span className="text-sm text-white/50"> / شهر</span></p>
            <ul className="mt-4 grid gap-2 text-sm text-white/65">
              {plan.features.map((feature) => (
                <li key={feature}>• {feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
