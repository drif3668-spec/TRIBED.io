"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/lib/auth-actions";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, undefined);

  return (
    <form action={formAction} className="glass w-full max-w-md rounded-2xl p-8">
      <Link href="/" className="text-2xl font-black">TRIBED<span className="text-neon">.io</span></Link>
      <h1 className="mt-8 text-2xl font-black">إنشاء حساب</h1>
      <div className="mt-6 grid gap-4">
        <input
          name="name"
          required
          minLength={2}
          autoComplete="name"
          className="rounded-lg border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-neon"
          placeholder="الاسم الكامل"
        />
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-lg border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-neon"
          placeholder="البريد الإلكتروني"
        />
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="rounded-lg border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-neon"
          placeholder="كلمة المرور (8 أحرف على الأقل)"
        />
        {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
        <button className="btn-primary disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "جارٍ الإنشاء..." : "ابدأ التجربة المجانية"}
        </button>
      </div>
      <p className="mt-5 text-sm text-white/55">يحصل الحساب الجديد على تجربة مجانية لمدة 14 يومًا.</p>
      <p className="mt-2 text-sm text-white/55">
        لديك حساب بالفعل؟ <Link href="/login" className="text-neon hover:underline">تسجيل الدخول</Link>
      </p>
    </form>
  );
}
