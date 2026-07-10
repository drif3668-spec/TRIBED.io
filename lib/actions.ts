"use server";

import { revalidatePath } from "next/cache";
import { createCipheriv, randomBytes, scryptSync } from "crypto";
import { z } from "zod";
import { maskAccountId } from "./utils";
import { sql, writeActivity } from "./db";

const checkbox = z.preprocess((value) => value === true || value === "true" || value === "on", z.boolean());

function encryptSecret(value: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 24) {
    throw new Error("AUTH_SECRET must be set to encrypt sensitive trading data");
  }
  const iv = randomBytes(12);
  const key = scryptSync(secret, "tribed-sensitive-data", 32);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64")}.${tag.toString("base64")}.${encrypted.toString("base64")}`;
}

const strategySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  avatarUrl: z.string().url().optional().or(z.literal("")),
  description: z.string().min(4),
  platform: z.enum(["MT4", "MT5", "BOTH"]),
  successRate: z.coerce.number().min(0).max(100),
  monthlyReturn: z.coerce.number(),
  riskLevel: z.enum(["low", "medium", "high"]),
  copiers: z.coerce.number().min(0),
  averageTradeDuration: z.string().min(1),
  symbols: z.string(),
  minBalance: z.coerce.number().min(0),
  status: z.enum(["active", "paused", "review"]),
  isFeatured: checkbox.default(false),
  sortOrder: z.coerce.number().default(0)
});

export async function upsertStrategy(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const data = strategySchema.parse(Object.fromEntries(formData));
  const symbols = data.symbols.split(",").map((item) => item.trim()).filter(Boolean);

  if (data.id) {
    await sql`
      update strategies set
        name = ${data.name}, avatar_url = ${data.avatarUrl || null}, description = ${data.description},
        platform = ${data.platform}, success_rate = ${data.successRate}, monthly_return = ${data.monthlyReturn},
        risk_level = ${data.riskLevel}, copiers = ${data.copiers}, average_trade_duration = ${data.averageTradeDuration},
        symbols = ${symbols}, min_balance = ${data.minBalance}, status = ${data.status},
        is_featured = ${data.isFeatured}, sort_order = ${data.sortOrder}, updated_at = now()
      where id = ${data.id}
    `;
    await writeActivity("update", "strategy", data.id);
  } else {
    const rows = await sql`
      insert into strategies (
        name, avatar_url, description, platform, success_rate, monthly_return, risk_level, copiers,
        average_trade_duration, symbols, min_balance, status, is_featured, sort_order
      )
      values (
        ${data.name}, ${data.avatarUrl || null}, ${data.description}, ${data.platform}, ${data.successRate},
        ${data.monthlyReturn}, ${data.riskLevel}, ${data.copiers}, ${data.averageTradeDuration},
        ${symbols}, ${data.minBalance}, ${data.status}, ${data.isFeatured}, ${data.sortOrder}
      )
      returning id
    `;
    await writeActivity("create", "strategy", String(rows[0].id));
  }

  revalidatePath("/");
  revalidatePath("/admin/strategies");
  revalidatePath("/dashboard/strategies");
}

export async function deleteStrategy(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const id = String(formData.get("id"));
  await sql`delete from strategies where id = ${id}`;
  await writeActivity("delete", "strategy", id);
  revalidatePath("/");
  revalidatePath("/admin/strategies");
}

const accountSchema = z.object({
  platform: z.enum(["MT4", "MT5"]),
  brokerName: z.string().min(2),
  leverage: z.string().min(2),
  accountId: z.string().min(4),
  investorPassword: z.string().min(6),
  balance: z.coerce.number().min(0),
  accountType: z.enum(["Demo", "Live"])
});

export async function createTradingAccount(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const data = accountSchema.parse(Object.fromEntries(formData));
  const userId = process.env.TRIBED_DEMO_USER_ID ?? "00000000-0000-0000-0000-000000000001";

  await sql`
    insert into trading_accounts (
      user_id, platform, broker_name, leverage, account_id_masked, investor_password_encrypted,
      balance, account_type, status
    )
    values (
      ${userId}, ${data.platform}, ${data.brokerName}, ${data.leverage}, ${maskAccountId(data.accountId)},
      ${encryptSecret(data.investorPassword)}, ${data.balance}, ${data.accountType}, 'pending'
    )
  `;
  await writeActivity("create", "trading_account");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/linking");
}

const planSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  priceUsd: z.coerce.number().min(0),
  trialDays: z.coerce.number().min(0),
  features: z.string(),
  isPopular: checkbox.default(false),
  isActive: checkbox.default(false),
  sortOrder: z.coerce.number().default(0)
});

export async function upsertPlan(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const data = planSchema.parse(Object.fromEntries(formData));
  const features = data.features.split("\n").map((item) => item.trim()).filter(Boolean);
  if (data.id) {
    await sql`
      update plans set name = ${data.name}, price_usd = ${data.priceUsd}, trial_days = ${data.trialDays},
      features = ${features}, is_popular = ${data.isPopular}, is_active = ${data.isActive},
      sort_order = ${data.sortOrder}, updated_at = now()
      where id = ${data.id}
    `;
    await writeActivity("update", "plan", data.id);
  } else {
    const rows = await sql`
      insert into plans (name, price_usd, trial_days, features, is_popular, is_active, sort_order)
      values (${data.name}, ${data.priceUsd}, ${data.trialDays}, ${features}, ${data.isPopular}, ${data.isActive}, ${data.sortOrder})
      returning id
    `;
    await writeActivity("create", "plan", String(rows[0].id));
  }
  revalidatePath("/");
  revalidatePath("/admin/plans");
}

export async function deletePlan(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const id = String(formData.get("id"));
  await sql`delete from plans where id = ${id}`;
  await writeActivity("delete", "plan", id);
  revalidatePath("/");
  revalidatePath("/admin/plans");
}

const testimonialSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  country: z.string().min(2),
  avatarUrl: z.string().url().optional().or(z.literal("")),
  stars: z.coerce.number().min(1).max(5),
  comment: z.string().min(4),
  reviewDate: z.string().min(8),
  visible: checkbox.default(false)
});

export async function upsertTestimonial(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const data = testimonialSchema.parse(Object.fromEntries(formData));
  if (data.id) {
    await sql`
      update testimonials set name = ${data.name}, country = ${data.country}, avatar_url = ${data.avatarUrl || null},
      stars = ${data.stars}, comment = ${data.comment}, review_date = ${data.reviewDate}, visible = ${data.visible},
      updated_at = now()
      where id = ${data.id}
    `;
    await writeActivity("update", "testimonial", data.id);
  } else {
    const rows = await sql`
      insert into testimonials (name, country, avatar_url, stars, comment, review_date, visible)
      values (${data.name}, ${data.country}, ${data.avatarUrl || null}, ${data.stars}, ${data.comment}, ${data.reviewDate}, ${data.visible})
      returning id
    `;
    await writeActivity("create", "testimonial", String(rows[0].id));
  }
  revalidatePath("/");
  revalidatePath("/admin/reviews");
}

export async function deleteTestimonial(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const id = String(formData.get("id"));
  await sql`delete from testimonials where id = ${id}`;
  await writeActivity("delete", "testimonial", id);
  revalidatePath("/");
  revalidatePath("/admin/reviews");
}

export async function requestStrategyLink(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const userId = process.env.TRIBED_DEMO_USER_ID ?? "00000000-0000-0000-0000-000000000001";
  const strategyId = String(formData.get("strategyId"));
  const accountId = String(formData.get("accountId"));
  await sql`
    insert into strategy_links (user_id, strategy_id, trading_account_id, status)
    values (${userId}, ${strategyId}, ${accountId}, 'pending')
  `;
  await writeActivity("request_link", "strategy", strategyId);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/strategies");
}
