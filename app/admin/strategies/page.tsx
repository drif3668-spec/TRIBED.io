import type { InputHTMLAttributes } from "react";
import { deleteStrategy, upsertStrategy } from "@/lib/actions";
import { getStrategies } from "@/lib/db";
import { AppShell } from "@/components/dashboard/AppShell";
import { ConfirmDeleteButton } from "@/components/dashboard/ConfirmDeleteButton";
import { riskLabel } from "@/lib/utils";

export default async function AdminStrategiesPage() {
  const strategies = await getStrategies({ includeInactive: true });
  return (
    <AppShell title="إدارة الاستراتيجيات" mode="admin">
      <section className="glass rounded-xl p-6">
        <h2 className="text-xl font-black">إضافة استراتيجية</h2>
        <form action={upsertStrategy} className="mt-5 grid gap-3 md:grid-cols-3">
          <Input name="name" placeholder="اسم الاستراتيجية" />
          <Input name="avatarUrl" placeholder="رابط الصورة" />
          <select name="platform" className="field"><option>MT4</option><option>MT5</option><option>BOTH</option></select>
          <Input name="successRate" placeholder="نسبة النجاح" type="number" />
          <Input name="monthlyReturn" placeholder="نسبة الربح الشهرية" type="number" />
          <select name="riskLevel" className="field"><option value="low">منخفض</option><option value="medium">متوسط</option><option value="high">مرتفع</option></select>
          <Input name="copiers" placeholder="عدد الناسخين" type="number" />
          <Input name="averageTradeDuration" placeholder="مدة الصفقة المتوسطة" />
          <Input name="symbols" placeholder="XAUUSD, EURUSD" />
          <Input name="minBalance" placeholder="الحد الأدنى للرصيد" type="number" />
          <select name="status" className="field"><option value="active">نشطة</option><option value="paused">متوقفة</option><option value="review">تحت المراجعة</option></select>
          <Input name="sortOrder" placeholder="ترتيب الظهور" type="number" />
          <textarea name="description" className="field md:col-span-2" placeholder="وصف مختصر" required />
          <label className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3"><input type="checkbox" name="isFeatured" value="true" /> استراتيجية مميزة</label>
          <button className="btn-primary md:col-span-3">حفظ الاستراتيجية</button>
        </form>
      </section>

      <section className="glass mt-6 overflow-x-auto rounded-xl p-6">
        <h2 className="text-xl font-black">الاستراتيجيات الحالية</h2>
        <table className="mt-5 w-full min-w-[900px] text-sm">
          <thead className="text-white/55">
            <tr className="border-b border-white/10 text-right">
              {["الاسم", "الربح", "المخاطرة", "المنصة", "الناسخين", "الحالة", "إجراءات"].map((head) => <th key={head} className="py-3">{head}</th>)}
            </tr>
          </thead>
          <tbody>
            {strategies.map((strategy) => (
              <tr key={strategy.id} className="border-b border-white/5">
                <td className="py-3 font-black">{strategy.name}</td>
                <td className="text-neon">+{strategy.monthlyReturn}%</td>
                <td>{riskLabel(strategy.riskLevel)}</td>
                <td>{strategy.platform}</td>
                <td>{strategy.copiers}</td>
                <td>{strategy.status}</td>
                <td>
                  <div className="flex gap-2">
                  <form action={upsertStrategy} className="contents">
                    <input type="hidden" name="id" value={strategy.id} />
                    <input type="hidden" name="name" value={strategy.name} />
                    <input type="hidden" name="avatarUrl" value={strategy.avatarUrl ?? ""} />
                    <input type="hidden" name="description" value={strategy.description} />
                    <input type="hidden" name="platform" value={strategy.platform} />
                    <input type="hidden" name="successRate" value={strategy.successRate} />
                    <input type="hidden" name="monthlyReturn" value={strategy.monthlyReturn} />
                    <input type="hidden" name="riskLevel" value={strategy.riskLevel} />
                    <input type="hidden" name="copiers" value={strategy.copiers} />
                    <input type="hidden" name="averageTradeDuration" value={strategy.averageTradeDuration} />
                    <input type="hidden" name="symbols" value={strategy.symbols.join(",")} />
                    <input type="hidden" name="minBalance" value={strategy.minBalance} />
                    <input type="hidden" name="isFeatured" value={String(strategy.isFeatured)} />
                    <input type="hidden" name="sortOrder" value={strategy.sortOrder} />
                    <input type="hidden" name="status" value={strategy.status === "active" ? "paused" : "active"} />
                    <button className="rounded-lg border border-neon/30 px-3 py-1.5 text-neon">
                      {strategy.status === "active" ? "إيقاف" : "تفعيل"}
                    </button>
                  </form>
                  <form action={deleteStrategy}>
                    <input type="hidden" name="id" value={strategy.id} />
                    <ConfirmDeleteButton />
                  </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}

function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className="field" required={props.name !== "avatarUrl"} />;
}
