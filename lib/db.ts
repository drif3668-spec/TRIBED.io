import { neon } from "@neondatabase/serverless";
import type {
  AdminActivityRow,
  AdminLinkRequestRow,
  AdminOverviewStats,
  AdminTradingAccountRow,
  AdminUserRow,
  NotificationItem,
  Plan,
  Strategy,
  Testimonial,
  Trade,
  TradingAccount,
  UserSubscription
} from "./types";

const databaseUrl = process.env.DATABASE_URL;
const sql = databaseUrl ? neon(databaseUrl) : null;

if (!databaseUrl && process.env.NODE_ENV !== "test") {
  console.error("DATABASE_URL is not set. All database reads/writes will be disabled.");
}

function logQueryError(context: string, error: unknown) {
  console.error(`[db] ${context} failed:`, error instanceof Error ? error.message : error);
}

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

function mapTrade(row: Record<string, unknown>): Trade {
  return {
    id: String(row.id),
    symbol: String(row.symbol),
    side: row.side as Trade["side"],
    entryPrice: Number(row.entry_price ?? 0),
    stopLoss: row.stop_loss !== null && row.stop_loss !== undefined ? Number(row.stop_loss) : null,
    takeProfit: row.take_profit !== null && row.take_profit !== undefined ? Number(row.take_profit) : null,
    lotSize: Number(row.lot_size ?? 0),
    riskPercent: Number(row.risk_percent ?? 0),
    openedAt: String(row.opened_at),
    closedAt: row.closed_at ? String(row.closed_at) : null,
    status: row.status as Trade["status"],
    resultAmount: row.result_amount !== null && row.result_amount !== undefined ? Number(row.result_amount) : null,
    strategyName: row.strategy_name ? String(row.strategy_name) : null,
    accountLabel: row.account_label ? String(row.account_label) : null,
    clientName: row.client_name ? String(row.client_name) : null
  };
}

function mapNotification(row: Record<string, unknown>): NotificationItem {
  return {
    id: String(row.id),
    type: row.type as NotificationItem["type"],
    title: String(row.title),
    body: String(row.body ?? ""),
    isRead: Boolean(row.is_read),
    createdAt: String(row.created_at)
  };
}

export async function getStrategies({ includeInactive = false } = {}) {
  if (!sql) return [] as Strategy[];
  try {
    const rows = includeInactive
      ? await sql`select * from strategies order by sort_order asc, created_at desc`
      : await sql`select * from strategies where status = 'active' order by is_featured desc, sort_order asc, created_at desc`;
    return rows.map(mapStrategy);
  } catch (error) {
    logQueryError("getStrategies", error);
    return [] as Strategy[];
  }
}

export async function getPlans({ includeInactive = false } = {}) {
  if (!sql) return [] as Plan[];
  try {
    const rows = includeInactive
      ? await sql`select * from plans order by sort_order asc, price_usd asc`
      : await sql`select * from plans where is_active = true order by sort_order asc, price_usd asc`;
    return rows.map(mapPlan);
  } catch (error) {
    logQueryError("getPlans", error);
    return [] as Plan[];
  }
}

export async function getTestimonials({ includeHidden = false } = {}) {
  if (!sql) return [] as Testimonial[];
  try {
    const rows = includeHidden
      ? await sql`select * from testimonials order by review_date desc`
      : await sql`select * from testimonials where visible = true order by review_date desc`;
    return rows.map(mapTestimonial);
  } catch (error) {
    logQueryError("getTestimonials", error);
    return [] as Testimonial[];
  }
}

export async function getTradingAccounts(userId: string) {
  if (!sql) return [] as TradingAccount[];
  try {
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
  } catch (error) {
    logQueryError("getTradingAccounts", error);
    return [] as TradingAccount[];
  }
}

export async function getClientDashboardSummary(userId: string) {
  const empty = {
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
  if (!sql) return empty;

  try {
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
  } catch (error) {
    logQueryError("getClientDashboardSummary", error);
    return empty;
  }
}

export async function getUserTrades(userId: string, limit = 100) {
  if (!sql) return [] as Trade[];
  try {
    const rows = await sql`
      select
        t.id, t.symbol, t.side, t.entry_price, t.stop_loss, t.take_profit, t.lot_size, t.risk_percent,
        t.opened_at, t.closed_at, t.status, t.result_amount, s.name as strategy_name
      from trades t
      left join strategies s on s.id = t.strategy_id
      where t.user_id = ${userId}
      order by t.opened_at desc
      limit ${limit}
    `;
    return rows.map(mapTrade);
  } catch (error) {
    logQueryError("getUserTrades", error);
    return [] as Trade[];
  }
}

export async function getUserSubscription(userId: string): Promise<UserSubscription | null> {
  if (!sql) return null;
  try {
    const rows = await sql`
      select sub.id, sub.status, sub.starts_at, sub.ends_at, p.name as plan_name, p.price_usd as plan_price_usd, u.trial_ends_at
      from subscriptions sub
      join users u on u.id = sub.user_id
      left join plans p on p.id = sub.plan_id
      where sub.user_id = ${userId}
      order by sub.created_at desc
      limit 1
    `;
    if (!rows.length) return null;
    const row = rows[0];
    return {
      id: String(row.id),
      status: row.status as UserSubscription["status"],
      startsAt: String(row.starts_at),
      endsAt: row.ends_at ? String(row.ends_at) : null,
      planName: row.plan_name ? String(row.plan_name) : null,
      planPriceUsd: row.plan_price_usd !== null && row.plan_price_usd !== undefined ? Number(row.plan_price_usd) : null,
      trialEndsAt: String(row.trial_ends_at)
    };
  } catch (error) {
    logQueryError("getUserSubscription", error);
    return null;
  }
}

export async function getNotifications(userId: string, limit = 30) {
  if (!sql) return [] as NotificationItem[];
  try {
    const rows = await sql`
      select id, type, title, body, is_read, created_at
      from notifications
      where user_id = ${userId}
      order by created_at desc
      limit ${limit}
    `;
    return rows.map(mapNotification);
  } catch (error) {
    logQueryError("getNotifications", error);
    return [] as NotificationItem[];
  }
}

export async function getUnreadNotificationCount(userId: string) {
  if (!sql) return 0;
  try {
    const rows = await sql`select count(*)::int as n from notifications where user_id = ${userId} and is_read = false`;
    return Number(rows[0]?.n ?? 0);
  } catch (error) {
    logQueryError("getUnreadNotificationCount", error);
    return 0;
  }
}

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const empty: AdminOverviewStats = {
    usersCount: 0,
    activeStrategiesCount: 0,
    activePlansCount: 0,
    averageRating: 0,
    pendingRequestsToday: 0
  };
  if (!sql) return empty;

  try {
    const [usersRow, strategiesRow, plansRow, ratingRow, requestsRow] = await Promise.all([
      sql`select count(*)::int as n from users`,
      sql`select count(*)::int as n from strategies where status = 'active'`,
      sql`select count(*)::int as n from plans where is_active = true`,
      sql`select coalesce(avg(stars), 0)::numeric(3,2) as avg from testimonials where visible = true`,
      sql`
        select
          (select count(*) from trading_accounts where created_at::date = current_date) +
          (select count(*) from strategy_links where created_at::date = current_date) as n
      `
    ]);

    return {
      usersCount: Number(usersRow[0]?.n ?? 0),
      activeStrategiesCount: Number(strategiesRow[0]?.n ?? 0),
      activePlansCount: Number(plansRow[0]?.n ?? 0),
      averageRating: Number(ratingRow[0]?.avg ?? 0),
      pendingRequestsToday: Number(requestsRow[0]?.n ?? 0)
    };
  } catch (error) {
    logQueryError("getAdminOverviewStats", error);
    return empty;
  }
}

export async function getAdminUsers(): Promise<AdminUserRow[]> {
  if (!sql) return [];
  try {
    const rows = await sql`
      select
        u.id, u.name, u.email, u.role, u.created_at, u.trial_ends_at,
        s.status as subscription_status, p.name as plan_name,
        (select count(*) from trading_accounts ta where ta.user_id = u.id) as accounts_count
      from users u
      left join lateral (
        select status, plan_id from subscriptions where user_id = u.id order by created_at desc limit 1
      ) s on true
      left join plans p on p.id = s.plan_id
      order by u.created_at desc
    `;
    return rows.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      role: row.role as AdminUserRow["role"],
      createdAt: String(row.created_at),
      trialEndsAt: String(row.trial_ends_at),
      subscriptionStatus: row.subscription_status ? String(row.subscription_status) : null,
      planName: row.plan_name ? String(row.plan_name) : null,
      accountsCount: Number(row.accounts_count ?? 0)
    }));
  } catch (error) {
    logQueryError("getAdminUsers", error);
    return [];
  }
}

export async function getAdminTradingAccounts(): Promise<AdminTradingAccountRow[]> {
  if (!sql) return [];
  try {
    const rows = await sql`
      select
        ta.id, u.name as client_name, u.email as client_email, ta.platform, ta.broker_name,
        ta.account_id_masked, ta.leverage, ta.balance, ta.account_type, ta.status, ta.created_at
      from trading_accounts ta
      join users u on u.id = ta.user_id
      order by case when ta.status = 'pending' then 0 else 1 end, ta.created_at desc
    `;
    return rows.map((row) => ({
      id: String(row.id),
      clientName: String(row.client_name),
      clientEmail: String(row.client_email),
      platform: row.platform as AdminTradingAccountRow["platform"],
      brokerName: String(row.broker_name),
      accountIdMasked: String(row.account_id_masked),
      leverage: String(row.leverage),
      balance: Number(row.balance ?? 0),
      accountType: row.account_type as AdminTradingAccountRow["accountType"],
      status: row.status as AdminTradingAccountRow["status"],
      createdAt: String(row.created_at)
    }));
  } catch (error) {
    logQueryError("getAdminTradingAccounts", error);
    return [];
  }
}

export async function getAdminLinkRequests(): Promise<AdminLinkRequestRow[]> {
  if (!sql) return [];
  try {
    const rows = await sql`
      select
        sl.id, u.name as client_name, s.name as strategy_name,
        (ta.platform || ' · ' || ta.broker_name || ' · ' || ta.account_id_masked) as account_label,
        sl.risk_percent, sl.status, sl.created_at
      from strategy_links sl
      join users u on u.id = sl.user_id
      join strategies s on s.id = sl.strategy_id
      join trading_accounts ta on ta.id = sl.trading_account_id
      order by case when sl.status = 'pending' then 0 else 1 end, sl.created_at desc
    `;
    return rows.map((row) => ({
      id: String(row.id),
      clientName: String(row.client_name),
      strategyName: String(row.strategy_name),
      accountLabel: String(row.account_label),
      riskPercent: Number(row.risk_percent ?? 0),
      status: row.status as AdminLinkRequestRow["status"],
      createdAt: String(row.created_at)
    }));
  } catch (error) {
    logQueryError("getAdminLinkRequests", error);
    return [];
  }
}

export async function getAdminTrades(limit = 100): Promise<Trade[]> {
  if (!sql) return [];
  try {
    const rows = await sql`
      select
        t.id, t.symbol, t.side, t.entry_price, t.stop_loss, t.take_profit, t.lot_size, t.risk_percent,
        t.opened_at, t.closed_at, t.status, t.result_amount,
        u.name as client_name, s.name as strategy_name,
        (ta.platform || ' · ' || ta.broker_name) as account_label
      from trades t
      left join users u on u.id = t.user_id
      left join strategies s on s.id = t.strategy_id
      left join trading_accounts ta on ta.id = t.trading_account_id
      order by t.opened_at desc
      limit ${limit}
    `;
    return rows.map(mapTrade);
  } catch (error) {
    logQueryError("getAdminTrades", error);
    return [];
  }
}

export async function getActiveTradingAccountsForAdmin() {
  if (!sql) return [] as { accountId: string; userId: string; clientName: string; label: string }[];
  try {
    const rows = await sql`
      select ta.id as account_id, u.id as user_id, u.name as client_name, ta.platform, ta.broker_name, ta.account_id_masked
      from trading_accounts ta
      join users u on u.id = ta.user_id
      where ta.status = 'active'
      order by u.name asc
    `;
    return rows.map((row) => ({
      accountId: String(row.account_id),
      userId: String(row.user_id),
      clientName: String(row.client_name),
      label: `${row.client_name} · ${row.platform} · ${row.broker_name} · ${row.account_id_masked}`
    }));
  } catch (error) {
    logQueryError("getActiveTradingAccountsForAdmin", error);
    return [];
  }
}

export async function getAdminActivityLog(limit = 50): Promise<AdminActivityRow[]> {
  if (!sql) return [];
  try {
    const rows = await sql`
      select id, actor_email, action, entity_type, entity_id, created_at
      from admin_activity_log
      order by created_at desc
      limit ${limit}
    `;
    return rows.map((row) => ({
      id: String(row.id),
      actorEmail: String(row.actor_email),
      action: String(row.action),
      entityType: String(row.entity_type),
      entityId: row.entity_id ? String(row.entity_id) : null,
      createdAt: String(row.created_at)
    }));
  } catch (error) {
    logQueryError("getAdminActivityLog", error);
    return [];
  }
}

export async function writeActivity(
  actor: { id?: string | null; email: string },
  action: string,
  entityType: string,
  entityId?: string
) {
  if (!sql) return;
  try {
    await sql`
      insert into admin_activity_log (actor_id, actor_email, action, entity_type, entity_id)
      values (${actor.id ?? null}, ${actor.email}, ${action}, ${entityType}, ${entityId ?? null})
    `;
  } catch (error) {
    logQueryError("writeActivity", error);
  }
}

export { sql };
