"use server";

import { revalidatePath } from "next/cache";
import { createCipheriv, randomBytes, randomUUID, scryptSync } from "crypto";
import { z } from "zod";
import { maskAccountId } from "./utils";
import { sql } from "./db";
import { requireAdmin, requireUser } from "./auth";

const checkbox = z.preprocess((value) => value === true || value === "true" || value === "on", z.boolean());
const optionalNumber = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? undefined : value),
  z.coerce.number().optional()
);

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

async function runTransaction(queries: Parameters<NonNullable<typeof sql>["transaction"]>[0], context: string) {
  if (!sql) throw new Error("DATABASE_URL is required");
  try {
    await sql.transaction(queries);
  } catch (error) {
    console.error(`[actions] ${context} failed:`, error instanceof Error ? error.message : error);
    throw new Error("تعذر تنفيذ العملية، حاول مرة أخرى");
  }
}

// ---------- Strategies (admin) ----------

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
  const admin = await requireAdmin();
  const data = strategySchema.parse(Object.fromEntries(formData));
  const symbols = data.symbols.split(",").map((item) => item.trim()).filter(Boolean);

  if (data.id) {
    await runTransaction(
      [
        sql`
          update strategies set
            name = ${data.name}, avatar_url = ${data.avatarUrl || null}, description = ${data.description},
            platform = ${data.platform}, success_rate = ${data.successRate}, monthly_return = ${data.monthlyReturn},
            risk_level = ${data.riskLevel}, copiers = ${data.copiers}, average_trade_duration = ${data.averageTradeDuration},
            symbols = ${symbols}, min_balance = ${data.minBalance}, status = ${data.status},
            is_featured = ${data.isFeatured}, sort_order = ${data.sortOrder}, updated_at = now()
          where id = ${data.id}
        `,
        sql`
          insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
          values (${admin.id}, ${admin.email}, 'update', 'strategy', ${data.id})
        `
      ],
      "upsertStrategy:update"
    );
  } else {
    const id = randomUUID();
    await runTransaction(
      [
        sql`
          insert into strategies (
            id, name, avatar_url, description, platform, success_rate, monthly_return, risk_level, copiers,
            average_trade_duration, symbols, min_balance, status, is_featured, sort_order
          )
          values (
            ${id}, ${data.name}, ${data.avatarUrl || null}, ${data.description}, ${data.platform}, ${data.successRate},
            ${data.monthlyReturn}, ${data.riskLevel}, ${data.copiers}, ${data.averageTradeDuration},
            ${symbols}, ${data.minBalance}, ${data.status}, ${data.isFeatured}, ${data.sortOrder}
          )
        `,
        sql`
          insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
          values (${admin.id}, ${admin.email}, 'create', 'strategy', ${id})
        `
      ],
      "upsertStrategy:create"
    );
  }

  revalidatePath("/");
  revalidatePath("/admin/strategies");
  revalidatePath("/dashboard/strategies");
}

export async function deleteStrategy(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const admin = await requireAdmin();
  const id = String(formData.get("id"));

  await runTransaction(
    [
      sql`delete from strategies where id = ${id}`,
      sql`
        insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
        values (${admin.id}, ${admin.email}, 'delete', 'strategy', ${id})
      `
    ],
    "deleteStrategy"
  );

  revalidatePath("/");
  revalidatePath("/admin/strategies");
}

// ---------- Trading accounts (client submits, admin reviews) ----------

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
  const user = await requireUser();
  const data = accountSchema.parse(Object.fromEntries(formData));
  const id = randomUUID();

  await runTransaction(
    [
      sql`
        insert into trading_accounts (
          id, user_id, platform, broker_name, leverage, account_id_masked, investor_password_encrypted,
          balance, account_type, status
        )
        values (
          ${id}, ${user.id}, ${data.platform}, ${data.brokerName}, ${data.leverage}, ${maskAccountId(data.accountId)},
          ${encryptSecret(data.investorPassword)}, ${data.balance}, ${data.accountType}, 'pending'
        )
      `,
      sql`
        insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
        values (${user.id}, ${user.email}, 'request', 'trading_account', ${id})
      `,
      sql`
        insert into notifications (user_id, type, title, body)
        values (${user.id}, 'account', 'تم استلام طلب ربط الحساب', 'حسابك على ' || ${data.brokerName} || ' قيد المراجعة من فريق التداول.')
      `
    ],
    "createTradingAccount"
  );

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/accounts");
  revalidatePath("/dashboard/linking");
  revalidatePath("/admin/trading-accounts");
}

const accountStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["active", "rejected", "stopped"])
});

export async function updateTradingAccountStatus(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const admin = await requireAdmin();
  const data = accountStatusSchema.parse(Object.fromEntries(formData));

  const rows = await sql`select user_id, broker_name from trading_accounts where id = ${data.id} limit 1`;
  if (!rows.length) throw new Error("الحساب غير موجود");
  const account = rows[0];

  const notificationBody =
    data.status === "active"
      ? `تمت الموافقة على حساب ${account.broker_name} وأصبح جاهزًا لربط الاستراتيجيات.`
      : data.status === "rejected"
        ? `تم رفض طلب ربط حساب ${account.broker_name}. تواصل مع الدعم لمزيد من التفاصيل.`
        : `تم إيقاف حساب ${account.broker_name} مؤقتًا من قبل فريق التداول.`;

  await runTransaction(
    [
      sql`update trading_accounts set status = ${data.status}, updated_at = now() where id = ${data.id}`,
      sql`
        insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
        values (${admin.id}, ${admin.email}, ${`account_${data.status}`}, 'trading_account', ${data.id})
      `,
      sql`
        insert into notifications (user_id, type, title, body)
        values (${account.user_id}, 'account', 'تحديث حالة حساب التداول', ${notificationBody})
      `
    ],
    "updateTradingAccountStatus"
  );

  revalidatePath("/admin/trading-accounts");
  revalidatePath("/dashboard/accounts");
  revalidatePath("/dashboard");
}

// ---------- Plans (admin) ----------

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
  const admin = await requireAdmin();
  const data = planSchema.parse(Object.fromEntries(formData));
  const features = data.features.split("\n").map((item) => item.trim()).filter(Boolean);

  if (data.id) {
    await runTransaction(
      [
        sql`
          update plans set name = ${data.name}, price_usd = ${data.priceUsd}, trial_days = ${data.trialDays},
          features = ${features}, is_popular = ${data.isPopular}, is_active = ${data.isActive},
          sort_order = ${data.sortOrder}, updated_at = now()
          where id = ${data.id}
        `,
        sql`
          insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
          values (${admin.id}, ${admin.email}, 'update', 'plan', ${data.id})
        `
      ],
      "upsertPlan:update"
    );
  } else {
    const id = randomUUID();
    await runTransaction(
      [
        sql`
          insert into plans (id, name, price_usd, trial_days, features, is_popular, is_active, sort_order)
          values (${id}, ${data.name}, ${data.priceUsd}, ${data.trialDays}, ${features}, ${data.isPopular}, ${data.isActive}, ${data.sortOrder})
        `,
        sql`
          insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
          values (${admin.id}, ${admin.email}, 'create', 'plan', ${id})
        `
      ],
      "upsertPlan:create"
    );
  }
  revalidatePath("/");
  revalidatePath("/admin/plans");
}

export async function deletePlan(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const admin = await requireAdmin();
  const id = String(formData.get("id"));

  await runTransaction(
    [
      sql`delete from plans where id = ${id}`,
      sql`
        insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
        values (${admin.id}, ${admin.email}, 'delete', 'plan', ${id})
      `
    ],
    "deletePlan"
  );

  revalidatePath("/");
  revalidatePath("/admin/plans");
}

// ---------- Testimonials (admin) ----------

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
  const admin = await requireAdmin();
  const data = testimonialSchema.parse(Object.fromEntries(formData));

  if (data.id) {
    await runTransaction(
      [
        sql`
          update testimonials set name = ${data.name}, country = ${data.country}, avatar_url = ${data.avatarUrl || null},
          stars = ${data.stars}, comment = ${data.comment}, review_date = ${data.reviewDate}, visible = ${data.visible},
          updated_at = now()
          where id = ${data.id}
        `,
        sql`
          insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
          values (${admin.id}, ${admin.email}, 'update', 'testimonial', ${data.id})
        `
      ],
      "upsertTestimonial:update"
    );
  } else {
    const id = randomUUID();
    await runTransaction(
      [
        sql`
          insert into testimonials (id, name, country, avatar_url, stars, comment, review_date, visible)
          values (${id}, ${data.name}, ${data.country}, ${data.avatarUrl || null}, ${data.stars}, ${data.comment}, ${data.reviewDate}, ${data.visible})
        `,
        sql`
          insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
          values (${admin.id}, ${admin.email}, 'create', 'testimonial', ${id})
        `
      ],
      "upsertTestimonial:create"
    );
  }
  revalidatePath("/");
  revalidatePath("/admin/reviews");
}

export async function deleteTestimonial(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const admin = await requireAdmin();
  const id = String(formData.get("id"));

  await runTransaction(
    [
      sql`delete from testimonials where id = ${id}`,
      sql`
        insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
        values (${admin.id}, ${admin.email}, 'delete', 'testimonial', ${id})
      `
    ],
    "deleteTestimonial"
  );

  revalidatePath("/");
  revalidatePath("/admin/reviews");
}

// ---------- Strategy links (client requests, admin reviews) ----------

export async function requestStrategyLink(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const user = await requireUser();
  const strategyId = String(formData.get("strategyId"));
  const accountId = String(formData.get("accountId"));
  const id = randomUUID();

  await runTransaction(
    [
      sql`
        insert into strategy_links (id, user_id, strategy_id, trading_account_id, status)
        values (${id}, ${user.id}, ${strategyId}, ${accountId}, 'pending')
      `,
      sql`
        insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
        values (${user.id}, ${user.email}, 'request_link', 'strategy', ${strategyId})
      `,
      sql`
        insert into notifications (user_id, type, title, body)
        values (${user.id}, 'strategy', 'تم إرسال طلب ربط الاستراتيجية', 'طلبك قيد المراجعة، سيتم تفعيله فور موافقة فريق التداول.')
      `
    ],
    "requestStrategyLink"
  );

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/strategies");
  revalidatePath("/admin/link-requests");
}

const linkStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["active", "paused", "stopped"])
});

export async function updateLinkRequestStatus(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const admin = await requireAdmin();
  const data = linkStatusSchema.parse(Object.fromEntries(formData));

  const rows = await sql`
    select sl.user_id, s.name as strategy_name
    from strategy_links sl
    join strategies s on s.id = sl.strategy_id
    where sl.id = ${data.id}
    limit 1
  `;
  if (!rows.length) throw new Error("طلب الربط غير موجود");
  const link = rows[0];

  const notificationBody =
    data.status === "active"
      ? `تمت الموافقة على ربط استراتيجية ${link.strategy_name}.`
      : data.status === "paused"
        ? `تم إيقاف استراتيجية ${link.strategy_name} مؤقتًا.`
        : `تم رفض/إنهاء طلب ربط استراتيجية ${link.strategy_name}.`;

  await runTransaction(
    [
      sql`update strategy_links set status = ${data.status}, updated_at = now() where id = ${data.id}`,
      sql`
        insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
        values (${admin.id}, ${admin.email}, ${`link_${data.status}`}, 'strategy_link', ${data.id})
      `,
      sql`
        insert into notifications (user_id, type, title, body)
        values (${link.user_id}, 'strategy', 'تحديث طلب ربط الاستراتيجية', ${notificationBody})
      `
    ],
    "updateLinkRequestStatus"
  );

  revalidatePath("/admin/link-requests");
  revalidatePath("/dashboard/strategies");
  revalidatePath("/dashboard");
}

// ---------- Trades (admin creates/closes on behalf of clients) ----------

const createTradeSchema = z.object({
  accountId: z.string().min(1),
  strategyId: z.string().optional().or(z.literal("")),
  symbol: z.string().min(2),
  side: z.enum(["Buy", "Sell"]),
  entryPrice: z.coerce.number().positive(),
  stopLoss: optionalNumber,
  takeProfit: optionalNumber,
  lotSize: z.coerce.number().positive(),
  riskPercent: z.coerce.number().min(0).max(100)
});

export async function createTrade(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const admin = await requireAdmin();
  const data = createTradeSchema.parse(Object.fromEntries(formData));

  const accountRows = await sql`select user_id from trading_accounts where id = ${data.accountId} and status = 'active' limit 1`;
  if (!accountRows.length) throw new Error("حساب التداول غير موجود أو غير نشط");
  const userId = accountRows[0].user_id as string;
  const strategyId = data.strategyId || null;
  const id = randomUUID();

  await runTransaction(
    [
      sql`
        insert into trades (
          id, user_id, trading_account_id, strategy_id, symbol, side, entry_price, stop_loss, take_profit,
          lot_size, risk_percent, status
        )
        values (
          ${id}, ${userId}, ${data.accountId}, ${strategyId}, ${data.symbol.toUpperCase()}, ${data.side},
          ${data.entryPrice}, ${data.stopLoss ?? null}, ${data.takeProfit ?? null}, ${data.lotSize}, ${data.riskPercent}, 'open'
        )
      `,
      sql`
        insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
        values (${admin.id}, ${admin.email}, 'create', 'trade', ${id})
      `,
      sql`
        insert into notifications (user_id, type, title, body)
        values (${userId}, 'trade', 'صفقة جديدة', 'تم فتح صفقة ' || ${data.side} || ' على ' || ${data.symbol.toUpperCase()} || '.')
      `
    ],
    "createTrade"
  );

  revalidatePath("/admin/trades");
  revalidatePath("/dashboard/trades");
  revalidatePath("/dashboard");
}

const closeTradeSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["won", "lost", "closed"]),
  resultAmount: z.coerce.number()
});

export async function closeTrade(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const admin = await requireAdmin();
  const data = closeTradeSchema.parse(Object.fromEntries(formData));

  const rows = await sql`select user_id, symbol from trades where id = ${data.id} and status = 'open' limit 1`;
  if (!rows.length) throw new Error("الصفقة غير موجودة أو مغلقة بالفعل");
  const trade = rows[0];

  const signedResult =
    data.status === "won" ? Math.abs(data.resultAmount) : data.status === "lost" ? -Math.abs(data.resultAmount) : data.resultAmount;

  await runTransaction(
    [
      sql`
        update trades set status = ${data.status}, result_amount = ${signedResult}, closed_at = now()
        where id = ${data.id}
      `,
      sql`
        insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
        values (${admin.id}, ${admin.email}, 'close', 'trade', ${data.id})
      `,
      sql`
        insert into notifications (user_id, type, title, body)
        values (${trade.user_id}, 'trade', 'تم إغلاق صفقة', 'تم إغلاق صفقة ' || ${trade.symbol} || ' بنتيجة ' || ${signedResult} || ' دولار.')
      `
    ],
    "closeTrade"
  );

  revalidatePath("/admin/trades");
  revalidatePath("/dashboard/trades");
  revalidatePath("/dashboard");
}

// ---------- Notifications (client) ----------

export async function markNotificationRead(formData: FormData) {
  if (!sql) throw new Error("DATABASE_URL is required");
  const user = await requireUser();
  const id = String(formData.get("id"));

  await sql`update notifications set is_read = true where id = ${id} and user_id = ${user.id}`;
  revalidatePath("/dashboard/notifications");
  revalidatePath("/dashboard");
}

export async function markAllNotificationsRead() {
  if (!sql) throw new Error("DATABASE_URL is required");
  const user = await requireUser();

  await sql`update notifications set is_read = true where user_id = ${user.id} and is_read = false`;
  revalidatePath("/dashboard/notifications");
  revalidatePath("/dashboard");
}
