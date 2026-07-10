import { neon } from "@neondatabase/serverless";
import type { Plan, Strategy, Testimonial, TradingAccount } from "./types";

const databaseUrl = process.env.DATABASE_URL;
const sql = databaseUrl ? neon(databaseUrl) : null;

function mapStrategy(row: Record<string, unknown>): Strategy {
  return {
    id: String(row.id),
    name: String(row.name),
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    description: String(row.description ?? ""),
    platform: row.platform as Strategy["platform"],
    successRate: Number(row.success_rate ?? 0),
    monthlyReturn: Number(row.monthly_return ?? 0),
    riskLevel: row.risk_level as Strategy["riskLevel"],
    copiers: Number(row.copiers ?? 0),
    averageTradeDuration: String(row.average_trade_duration ?? ""),
    symbols: Array.isArray(row.symbols) ? (row.symbols as string[]) : [],
    minBalance: Number(row.min_balance ?? 0),
    status: row.status as Strategy["status"],
    isFeatured: Boolean(row.is_featured),
    sortOrder: Number(row.sort_order ?? 0)
  };
}

function mapPlan(row: Record<string, unknown>): Plan {
  return {
    id: String(row.id),
    name: String(row.name),
    priceUsd: Number(row.price_usd ?? 0),
    trialDays: Number(row.trial_days ?? 0),
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    isPopular: Boolean(row.is_popular),
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order ?? 0)
  };
}

function mapTestimonial(row: Record<string, unknown>): Testimonial {
  return {
    id: String(row.id),
    name: String(row.name),
    country: String(row.country ?? ""),
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    stars: Number(row.stars ?? 5),
    comment: String(row.comment ?? ""),
    reviewDate: String(row.review_date ?? ""),
    visible: Boolean(row.visible)
  };
}

export async function getStrategies({ includeInactive = false } = {}) {
  if (!sql) return [] as Strategy[];
  const rows = includeInactive
    ? await sql`select * from strategies order by sort_order asc, created_at desc`
    : await sql`select * from strategies where status = 'active' order by is_featured desc, sort_order asc, created_at desc`;
  return rows.map(mapStrategy);
}

export async function getPlans({ includeInactive = false } = {}) {
  if (!sql) return [] as Plan[];
  const rows = includeInactive
    ? await sql`select * from plans order by sort_order asc, price_usd asc`
    : await sql`select * from plans where is_active = true order by sort_order asc, price_usd asc`;
  return rows.map(mapPlan);
}

export async function getTestimonials({ includeHidden = false } = {}) {
  if (!sql) return [] as Testimonial[];
  const rows = includeHidden
    ? await sql`select * from testimonials order by review_date desc`
    : await sql`select * from testimonials where visible = true order by review_date desc`;
  return rows.map(mapTestimonial);
}

export async function getTradingAccounts(userId: string) {
  if (!sql) return [] as TradingAccount[];
  const rows = await sql`
    select id, platform, broker_name, account_id_masked, leverage, balance, account_type, status
    from trading_accounts
    where user_id = ${userId}
    order by created_at desc
  `;
  return rows.map((row) => ({
    id: String(row.id),
    platform: row.platform as TradingAccount["platform"],
    brokerName: String(row.broker_name),
    accountIdMasked: String(row.account_id_masked),
    leverage: String(row.leverage),
    balance: Number(row.balance ?? 0),
    accountType: row.account_type as TradingAccount["accountType"],
    status: row.status as TradingAccount["status"]
  }));
}

export async function getClientDashboardSummary(userId: string) {
  if (!sql) {
    return {
      balance: 0,
      totalProfit: 0,
      todayProfit: 0,
      sevenDayProfit: 0,
      thirtyDayProfit: 0,
      openTrades: 0,
      closedTrades: 0,
      riskPercent: 0,
      winRate: 0,
      lossRate: 0,
      bars: [0, 0, 0, 0, 0, 0, 0]
    };
  }

  const [accountRows, tradeRows, linkRows] = await Promise.all([
    sql`select coalesce(sum(balance), 0) as balance from trading_accounts where user_id = ${userId}`,
    sql`
      select
        coalesce(sum(result_amount), 0) as total_profit,
        coalesce(sum(result_amount) filter (where closed_at::date = current_date), 0) as today_profit,
        coalesce(sum(result_amount) filter (where closed_at >= now() - interval '7 days'), 0) as seven_day_profit,
        coalesce(sum(result_amount) filter (where closed_at >= now() - interval '30 days'), 0) as thirty_day_profit,
        count(*) filter (where status = 'open') as open_trades,
        count(*) filter (where status <> 'open') as closed_trades,
        count(*) filter (where status = 'won') as won_trades,
        count(*) filter (where status = 'lost') as lost_trades
      from trades
      where user_id = ${userId}
    `,
    sql`select coalesce(avg(risk_percent), 0) as risk_percent from strategy_links where user_id = ${userId} and status in ('active', 'pending')`
  ]);

  const trade = tradeRows[0];
  const won = Number(trade.won_trades ?? 0);
  const lost = Number(trade.lost_trades ?? 0);
  const decided = won + lost || 1;
  const totalProfit = Number(trade.total_profit ?? 0);

  return {
    balance: Number(accountRows[0].balance ?? 0),
    totalProfit,
    todayProfit: Number(trade.today_profit ?? 0),
    sevenDayProfit: Number(trade.seven_day_profit ?? 0),
    thirtyDayProfit: Number(trade.thirty_day_profit ?? 0),
    openTrades: Number(trade.open_trades ?? 0),
    closedTrades: Number(trade.closed_trades ?? 0),
    riskPercent: Number(linkRows[0].risk_percent ?? 0),
    winRate: Math.round((won / decided) * 100),
    lossRate: Math.round((lost / decided) * 100),
    bars: [0.18, 0.32, 0.28, 0.52, 0.48, 0.72, 1].map((ratio) => Math.max(8, Math.abs(totalProfit) * ratio))
  };
}

export async function writeActivity(action: string, entityType: string, entityId?: string) {
  if (!sql) return;
  await sql`
    insert into admin_activity_log (actor_email, action, entity_type, entity_id)
    values (${process.env.ADMIN_EMAIL ?? "admin@tribed.io"}, ${action}, ${entityType}, ${entityId ?? null})
  `;
}

export { sql };
