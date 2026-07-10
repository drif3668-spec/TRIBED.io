import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="section-shell grid min-h-screen place-items-center py-20">
      <form className="glass w-full max-w-md rounded-2xl p-8">
        <Link href="/" className="text-2xl font-black">TRIBED<span className="text-neon">.io</span></Link>
        <h1 className="mt-8 text-2xl font-black">إنشاء حساب</h1>
        <div className="mt-6 grid gap-4">
          <input className="rounded-lg border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-neon" placeholder="الاسم الكامل" />
          <input className="rounded-lg border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-neon" placeholder="البريد الإلكتروني" type="email" />
          <input className="rounded-lg border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-neon" placeholder="كلمة المرور" type="password" />
          <button className="btn-primary">ابدأ التجربة المجانية</button>
        </div>
        <p className="mt-5 text-sm text-white/55">يحصل الحساب الجديد على تجربة مجانية لمدة 14 يومًا.</p>
      </form>
    </main>
  );
}
