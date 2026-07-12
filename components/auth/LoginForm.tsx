"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/lib/auth-actions";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, undefined);

  return (
    <form action={formAction} className="glass w-full max-w-md rounded-2xl p-8">
      <Link href="/" className="text-2xl font-black">TRIBED<span className="text-neon">.io</span></Link>
      <h1 className="mt-8 text-2xl font-black">تسجيل الدخول</h1>
      <div className="mt-6 grid gap-4">
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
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
          autoComplete="current-password"
          className="rounded-lg border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-neon"
          placeholder="كلمة المرور"
        />
        {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
        <button className="btn-primary disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "جارٍ الدخول..." : "دخول"}
        </button>
      </div>
      <p className="mt-5 text-sm text-white/55">
        ليس لديك حساب؟ <Link href="/register" className="text-neon hover:underline">إنشاء حساب جديد</Link>
      </p>
    </form>
  );
}
