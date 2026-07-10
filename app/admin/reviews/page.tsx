import { deleteTestimonial, upsertTestimonial } from "@/lib/actions";
import { AppShell } from "@/components/dashboard/AppShell";
import { ConfirmDeleteButton } from "@/components/dashboard/ConfirmDeleteButton";
import { getTestimonials } from "@/lib/db";

export default async function AdminReviewsPage() {
  const reviews = await getTestimonials({ includeHidden: true });
  return (
    <AppShell title="إدارة التقييمات" mode="admin">
      <section className="glass rounded-xl p-6">
        <h2 className="text-xl font-black">إضافة تقييم</h2>
        <form action={upsertTestimonial} className="mt-5 grid gap-3 md:grid-cols-3">
          <input name="name" className="field" placeholder="اسم العميل" required />
          <input name="country" className="field" placeholder="الدولة" required />
          <input name="avatarUrl" className="field" placeholder="رابط الصورة" />
          <input name="stars" className="field" placeholder="عدد النجوم" type="number" min="1" max="5" required />
          <input name="reviewDate" className="field" type="date" required />
          <label className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3"><input type="checkbox" name="visible" value="true" /> ظاهر</label>
          <textarea name="comment" className="field md:col-span-3" placeholder="تعليق العميل" required />
          <button className="btn-primary md:col-span-3">حفظ التقييم</button>
        </form>
      </section>
      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {reviews.map((review) => (
          <article key={review.id} className="glass rounded-xl p-5">
            <form action={upsertTestimonial} className="grid gap-3">
              <input type="hidden" name="id" value={review.id} />
              <input name="name" className="field" defaultValue={review.name} />
              <input name="country" className="field" defaultValue={review.country} />
              <input name="avatarUrl" className="field" defaultValue={review.avatarUrl ?? ""} />
              <input name="stars" className="field" type="number" min="1" max="5" defaultValue={review.stars} />
              <input name="reviewDate" className="field" type="date" defaultValue={review.reviewDate.slice(0, 10)} />
              <textarea name="comment" className="field" defaultValue={review.comment} />
              <label className="flex gap-2 text-sm"><input type="checkbox" name="visible" value="true" defaultChecked={review.visible} /> ظاهر</label>
              <button className="btn-primary py-2">تعديل</button>
            </form>
            <form action={deleteTestimonial} className="mt-3">
              <input type="hidden" name="id" value={review.id} />
              <ConfirmDeleteButton />
            </form>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
