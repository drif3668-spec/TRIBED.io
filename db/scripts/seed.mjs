import { createCipheriv, randomBytes, scryptSync } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to .env before seeding.");
  process.exit(1);
}

const AUTH_SECRET = process.env.AUTH_SECRET;
if (!AUTH_SECRET || AUTH_SECRET.length < 24) {
  console.error("AUTH_SECRET must be set (24+ chars) before seeding.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

function encryptSecret(value) {
  const iv = randomBytes(12);
  const key = scryptSync(AUTH_SECRET, "tribed-sensitive-data", 32);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64")}.${tag.toString("base64")}.${encrypted.toString("base64")}`;
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@tribed.io";
const ADMIN_PASSWORD = "Admin@12345";
const DEMO_EMAIL = "demo@tribed.io";
const DEMO_PASSWORD = "Demo@12345";

const ADMIN_ID = "00000000-0000-0000-0000-000000000002";
const DEMO_USER_ID = process.env.TRIBED_DEMO_USER_ID ?? "00000000-0000-0000-0000-000000000001";
const PLAN_IDS = {
  demo: "10000000-0000-0000-0000-000000000001",
  starter: "10000000-0000-0000-0000-000000000002",
  pro: "10000000-0000-0000-0000-000000000003",
  vip: "10000000-0000-0000-0000-000000000004",
  funded: "10000000-0000-0000-0000-000000000005"
};
const STRATEGY_IDS = {
  aliMarkets: "20000000-0000-0000-0000-000000000001",
  goldHunter: "20000000-0000-0000-0000-000000000002",
  matrixTrades: "20000000-0000-0000-0000-000000000003",
  proScalper: "20000000-0000-0000-0000-000000000004"
};
const TESTIMONIAL_IDS = [
  "30000000-0000-0000-0000-000000000001",
  "30000000-0000-0000-0000-000000000002",
  "30000000-0000-0000-0000-000000000003"
];
const SUBSCRIPTION_ID = "40000000-0000-0000-0000-000000000001";
const TRADING_ACCOUNT_ID = "50000000-0000-0000-0000-000000000001";
const STRATEGY_LINK_ID = "60000000-0000-0000-0000-000000000001";
const TRADE_IDS = [
  "70000000-0000-0000-0000-000000000001",
  "70000000-0000-0000-0000-000000000002",
  "70000000-0000-0000-0000-000000000003",
  "70000000-0000-0000-0000-000000000004",
  "70000000-0000-0000-0000-000000000005"
];
const NOTIFICATION_IDS = [
  "80000000-0000-0000-0000-000000000001",
  "80000000-0000-0000-0000-000000000002",
  "80000000-0000-0000-0000-000000000003"
];
const ACTIVITY_LOG_ID = "90000000-0000-0000-0000-000000000001";

async function main() {
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const demoHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  await sql`
    insert into users (id, name, email, password_hash, role)
    values (${ADMIN_ID}, 'مدير المنصة', ${ADMIN_EMAIL}, ${adminHash}, 'admin')
    on conflict (id) do nothing
  `;
  await sql`
    insert into users (id, name, email, password_hash, role)
    values (${DEMO_USER_ID}, 'عميل تجريبي', ${DEMO_EMAIL}, ${demoHash}, 'client')
    on conflict (id) do nothing
  `;

  await sql`
    insert into plans (id, name, price_usd, trial_days, features, is_popular, is_active, sort_order)
    values
      (${PLAN_IDS.demo}, 'Demo', 0, 14, array['تجربة كاملة', 'وصول محدود للصفقات', 'دعم أساسي'], false, true, 1),
      (${PLAN_IDS.starter}, 'Starter', 29, 0, array['نسخ صفقة لحساب واحد', 'متداولان متاحان', 'دعم فني'], false, true, 2),
      (${PLAN_IDS.pro}, 'Pro', 59, 0, array['نسخ متعدد', 'إدارة مخاطرة متقدمة', 'تقارير أسبوعية', 'دعم أولوية'], true, true, 3),
      (${PLAN_IDS.vip}, 'VIP', 99, 0, array['استراتيجيات متعددة', 'تحليلات متقدمة', 'مدير حساب مخصص'], false, true, 4),
      (${PLAN_IDS.funded}, 'Funded', 149, 0, array['خدمات الحسابات الممولة', 'استشارة مخصصة', 'دعم كامل حتى القبول'], false, true, 5)
    on conflict (id) do nothing
  `;

  await sql`
    insert into strategies (id, name, description, platform, success_rate, monthly_return, risk_level, copiers, average_trade_duration, symbols, min_balance, status, is_featured, sort_order)
    values
      (${STRATEGY_IDS.aliMarkets}, 'Ali Markets', 'استراتيجية اتجاهية لإدارة صفقات الذهب والعملات الرئيسية مع تحكم محافظ في المخاطرة.', 'BOTH', 88.4, 27.43, 'medium', 1245, '45 دقيقة', array['XAUUSD','EURUSD'], 500, 'active', false, 1),
      (${STRATEGY_IDS.goldHunter}, 'Gold Hunter', 'تركيز على XAUUSD مع فلترة دخول متعددة وتخفيف تلقائي للحجم عند التذبذب.', 'MT5', 91.2, 18.76, 'low', 980, '35 دقيقة', array['XAUUSD'], 750, 'active', true, 2),
      (${STRATEGY_IDS.matrixTrades}, 'Matrix Trades', 'نظام تداول قصير المدى للسيولة العالية على العملات والمؤشرات.', 'MT4', 84.9, 16.21, 'medium', 760, '25 دقيقة', array['GBPUSD','US30','EURUSD'], 400, 'active', false, 3),
      (${STRATEGY_IDS.proScalper}, 'Pro Scalper', 'نسخ صفقات سريع بجلسات محددة ووقف خسارة منضبط.', 'BOTH', 79.7, 13.18, 'high', 640, '12 دقيقة', array['EURUSD','GBPUSD'], 300, 'active', false, 4)
    on conflict (id) do nothing
  `;

  await sql`
    insert into testimonials (id, name, country, stars, comment, review_date, visible)
    values
      (${TESTIMONIAL_IDS[0]}, 'محمد التريسي', 'المغرب', 5, 'منصة منظمة وتشرح المخاطر بوضوح قبل ربط الحساب.', current_date - 5, true),
      (${TESTIMONIAL_IDS[1]}, 'Ahmed K.', 'الإمارات', 5, 'أفضل تجربة متابعة صفقات استخدمتها على الموبايل.', current_date - 9, true),
      (${TESTIMONIAL_IDS[2]}, 'Youssef B.', 'تونس', 5, 'واجهة سهلة ومؤشرات الأداء واضحة جدًا.', current_date - 14, true)
    on conflict (id) do nothing
  `;

  await sql`
    insert into subscriptions (id, user_id, plan_id, status, starts_at, ends_at)
    values (${SUBSCRIPTION_ID}, ${DEMO_USER_ID}, ${PLAN_IDS.demo}, 'trial', now() - interval '1 day', now() + interval '13 days')
    on conflict (id) do nothing
  `;

  await sql`
    insert into trading_accounts (id, user_id, platform, broker_name, leverage, account_id_masked, investor_password_encrypted, balance, account_type, status)
    values (${TRADING_ACCOUNT_ID}, ${DEMO_USER_ID}, 'MT5', 'Exness', '1:500', '*****6789', ${encryptSecret("DemoInvestorPass123")}, 2500, 'Demo', 'active')
    on conflict (id) do nothing
  `;

  await sql`
    insert into strategy_links (id, user_id, strategy_id, trading_account_id, risk_percent, status)
    values (${STRATEGY_LINK_ID}, ${DEMO_USER_ID}, ${STRATEGY_IDS.goldHunter}, ${TRADING_ACCOUNT_ID}, 2, 'active')
    on conflict (id) do nothing
  `;

  await sql`
    insert into trades (id, user_id, trading_account_id, strategy_id, symbol, side, entry_price, stop_loss, take_profit, lot_size, risk_percent, opened_at, closed_at, status, result_amount)
    values
      (${TRADE_IDS[0]}, ${DEMO_USER_ID}, ${TRADING_ACCOUNT_ID}, ${STRATEGY_IDS.goldHunter}, 'XAUUSD', 'Buy', 2415.50, 2405.00, 2435.00, 0.5, 2, now() - interval '6 days', now() - interval '6 days' + interval '40 minutes', 'won', 128.50),
      (${TRADE_IDS[1]}, ${DEMO_USER_ID}, ${TRADING_ACCOUNT_ID}, ${STRATEGY_IDS.goldHunter}, 'XAUUSD', 'Sell', 2430.20, 2438.00, 2412.00, 0.5, 2, now() - interval '4 days', now() - interval '4 days' + interval '25 minutes', 'lost', -42.10),
      (${TRADE_IDS[2]}, ${DEMO_USER_ID}, ${TRADING_ACCOUNT_ID}, ${STRATEGY_IDS.goldHunter}, 'EURUSD', 'Buy', 1.0842, 1.0820, 1.0890, 1.0, 1.5, now() - interval '2 days', now() - interval '2 days' + interval '55 minutes', 'won', 96.00),
      (${TRADE_IDS[3]}, ${DEMO_USER_ID}, ${TRADING_ACCOUNT_ID}, ${STRATEGY_IDS.goldHunter}, 'XAUUSD', 'Buy', 2440.00, 2430.00, 2460.00, 0.5, 2, now() - interval '10 hours', now() - interval '9 hours', 'won', 61.75),
      (${TRADE_IDS[4]}, ${DEMO_USER_ID}, ${TRADING_ACCOUNT_ID}, ${STRATEGY_IDS.goldHunter}, 'XAUUSD', 'Sell', 2448.30, 2456.00, 2428.00, 0.5, 2, now() - interval '30 minutes', null, 'open', null)
    on conflict (id) do nothing
  `;

  await sql`
    insert into notifications (id, user_id, type, title, body, is_read, created_at)
    values
      (${NOTIFICATION_IDS[0]}, ${DEMO_USER_ID}, 'general', 'مرحبًا بك في TRIBED.io', 'تم إنشاء حسابك التجريبي بنجاح. تجربتك المجانية سارية لمدة 14 يومًا.', true, now() - interval '6 days'),
      (${NOTIFICATION_IDS[1]}, ${DEMO_USER_ID}, 'account', 'تم تفعيل حساب التداول', 'تمت الموافقة على حساب Exness MT5 وأصبح جاهزًا لربط الاستراتيجيات.', true, now() - interval '5 days'),
      (${NOTIFICATION_IDS[2]}, ${DEMO_USER_ID}, 'trade', 'صفقة جديدة على XAUUSD', 'تم فتح صفقة Sell على XAUUSD ضمن استراتيجية Gold Hunter.', false, now() - interval '30 minutes')
    on conflict (id) do nothing
  `;

  await sql`
    insert into admin_activity_log (id, actor_id, actor_email, action, entity_type, entity_id, created_at)
    values (${ACTIVITY_LOG_ID}, ${ADMIN_ID}, ${ADMIN_EMAIL}, 'approve', 'trading_account', ${TRADING_ACCOUNT_ID}, now() - interval '5 days')
    on conflict (id) do nothing
  `;

  console.log("Seed complete.\n");
  console.log("Demo accounts (change passwords after first login):");
  console.log(`  Admin  -> ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`  Client -> ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main().catch((error) => {
  console.error("Seeding failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
