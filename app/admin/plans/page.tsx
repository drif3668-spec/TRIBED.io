import { deletePlan, upsertPlan } from "@/lib/actions";
import { AppShell } from "@/components/dashboard/AppShell";
import { ConfirmDeleteButton } from "@/components/dashboard/ConfirmDeleteButton";
import { getPlans } from "@/lib/db";

export default async function AdminPlansPage() {
  const plans = await getPlans({ includeInactive: true });
  return (
    <AppShell title="إدارة الباقات" mode="admin">
      <section className="glass rounded-xl p-6">
        <h2 className="text-xl font-black">إضافة باقة</h2>
        <form action={upsertPlan} className="mt-5 grid gap-3 md:grid-cols-3">
          <input name="name" className="field" placeholder="اسم الباقة" required />
          <input name="priceUsd" className="field" placeholder="السعر بالدولار" type="number" required />
          <input name="trialDays" className="field" placeholder="أيام التجربة" type="number" required />
          <input name="sortOrder" className="field" placeholder="ترتيب الظهور" type="number" required />
          <label className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3"><input type="checkbox" name="isPopular" value="true" /> الأكثر شعبية</label>
          <label className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3"><input type="checkbox" name="isActive" value="true" /> نشطة</label>
          <textarea name="features" className="field md:col-span-3" placeholder="كل ميزة في سطر" required />
          <button className="btn-primary md:col-span-3">حفظ الباقة</button>
        </form>
      </section>
      <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {plans.map((plan) => (
          <article key={plan.id} className="glass rounded-xl p-5">
            <form action={upsertPlan} className="grid gap-3">
              <input type="hidden" name="id" value={plan.id} />
              <input name="name" className="field" defaultValue={plan.name} />
              <input name="priceUsd" className="field" type="number" defaultValue={plan.priceUsd} />
              <input name="trialDays" className="field" type="number" defaultValue={plan.trialDays} />
              <input name="sortOrder" className="field" type="number" defaultValue={plan.sortOrder} />
              <textarea name="features" className="field" defaultValue={plan.features.join("\n")} />
              <label className="flex gap-2 text-sm"><input type="checkbox" name="isPopular" value="true" defaultChecked={plan.isPopular} /> الأكثر شعبية</label>
              <label className="flex gap-2 text-sm"><input type="checkbox" name="isActive" value="true" defaultChecked={plan.isActive} /> نشطة</label>
              <button className="btn-primary py-2">تعديل</button>
            </form>
            <form action={deletePlan} className="mt-3">
              <input type="hidden" name="id" value={plan.id} />
              <ConfirmDeleteButton />
            </form>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
