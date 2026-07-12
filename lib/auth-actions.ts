"use server";

import { randomUUID } from "crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sql } from "./db";
import { createSession, destroySession, hashPassword, verifyPassword } from "./auth";

export type AuthFormState = { error?: string } | undefined;

async function requestMeta() {
  const hdrs = await headers();
  return {
    userAgent: hdrs.get("user-agent"),
    ipAddress: hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null
  };
}

const registerSchema = z.object({
  name: z.string().trim().min(2, "الاسم يجب أن يكون حرفين على الأقل").max(120),
  email: z.string().trim().toLowerCase().email("بريد إلكتروني غير صالح"),
  password: z.string().min(8, "كلمة المرور يجب ألا تقل عن 8 أحرف").max(200)
});

export async function registerAction(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!sql) return { error: "قاعدة البيانات غير متصلة حاليًا، حاول لاحقًا" };

  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }
  const { name, email, password } = parsed.data;

  let userId: string;
  try {
    const existing = await sql`select id from users where email = ${email} limit 1`;
    if (existing.length) {
      return { error: "هذا البريد الإلكتروني مسجل بالفعل" };
    }

    userId = randomUUID();
    const passwordHash = await hashPassword(password);
    const demoPlan = await sql`select id from plans where name = 'Demo' limit 1`;
    const planId = demoPlan[0]?.id ?? null;

    await sql.transaction([
      sql`
        insert into users (id, name, email, password_hash, role)
        values (${userId}, ${name}, ${email}, ${passwordHash}, 'client')
      `,
      sql`
        insert into subscriptions (user_id, plan_id, status, starts_at, ends_at)
        values (${userId}, ${planId}, 'trial', now(), now() + interval '14 days')
      `,
      sql`
        insert into notifications (user_id, type, title, body)
        values (${userId}, 'general', 'مرحبًا بك في TRIBED.io', 'تم إنشاء حسابك بنجاح، وبدأت تجربتك المجانية لمدة 14 يومًا.')
      `
    ]);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("duplicate key") || message.includes("users_email_key")) {
      return { error: "هذا البريد الإلكتروني مسجل بالفعل" };
    }
    console.error("registerAction failed:", message);
    return { error: "تعذر إنشاء الحساب حاليًا، حاول مرة أخرى" };
  }

  try {
    await createSession(userId, await requestMeta());
  } catch (error) {
    console.error("registerAction: session creation failed:", error instanceof Error ? error.message : error);
    redirect("/login");
  }

  redirect("/dashboard");
}

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("بريد إلكتروني غير صالح"),
  password: z.string().min(1, "أدخل كلمة المرور")
});

export async function loginAction(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!sql) return { error: "قاعدة البيانات غير متصلة حاليًا، حاول لاحقًا" };

  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "أدخل بريدًا إلكترونيًا وكلمة مرور صحيحين" };
  }
  const { email, password } = parsed.data;

  let user: { id: string; password_hash: string; role: string } | undefined;
  try {
    const rows = await sql`select id, password_hash, role from users where email = ${email} limit 1`;
    user = rows[0] as typeof user;
  } catch (error) {
    console.error("loginAction: lookup failed:", error instanceof Error ? error.message : error);
    return { error: "تعذر تسجيل الدخول حاليًا، حاول مرة أخرى" };
  }

  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" };
  }

  try {
    await createSession(user.id, await requestMeta());
  } catch (error) {
    console.error("loginAction: session creation failed:", error instanceof Error ? error.message : error);
    return { error: "تعذر تسجيل الدخول حاليًا، حاول مرة أخرى" };
  }

  const requestedNext = String(formData.get("next") ?? "");
  const isAdminPath = requestedNext.startsWith("/admin");
  const isDashboardPath = requestedNext.startsWith("/dashboard");
  const safeNext = user.role === "admin" ? (isAdminPath || isDashboardPath ? requestedNext : null) : isDashboardPath ? requestedNext : null;

  redirect(safeNext ?? (user.role === "admin" ? "/admin" : "/dashboard"));
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
