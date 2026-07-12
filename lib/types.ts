export type StrategyStatus = "active" | "paused" | "review";
export type RiskLevel = "low" | "medium" | "high";

export type Strategy = {
  id: string;
  name: string;
  avatarUrl: string | null;
  description: string;
  platform: "MT4" | "MT5" | "BOTH";
  successRate: number;
  monthlyReturn: number;
  riskLevel: RiskLevel;
  copiers: number;
  averageTradeDuration: string;
  symbols: string[];
  minBalance: number;
  status: StrategyStatus;
  isFeatured: boolean;
  sortOrder: number;
};

export type Testimonial = {
  id: string;
  name: string;
  country: string;
  avatarUrl: string | null;
  stars: number;
  comment: string;
  reviewDate: string;
  visible: boolean;
};

export type Plan = {
  id: string;
  name: string;
  priceUsd: number;
  trialDays: number;
  features: string[];
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
};

export type TradingAccount = {
  id: string;
  platform: "MT4" | "MT5";
  brokerName: string;
  accountIdMasked: string;
  leverage: string;
  balance: number;
  accountType: "Demo" | "Live";
  status: "pending" | "active" | "rejected" | "stopped";
};

export type UserRole = "client" | "admin";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type NotificationItem = {
  id: string;
  type: "general" | "trade" | "account" | "subscription" | "strategy";
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
};

export type Trade = {
  id: string;
  symbol: string;
  side: "Buy" | "Sell";
  entryPrice: number;
  stopLoss: number | null;
  takeProfit: number | null;
  lotSize: number;
  riskPercent: number;
  openedAt: string;
  closedAt: string | null;
  status: "open" | "closed" | "won" | "lost";
  resultAmount: number | null;
  strategyName?: string | null;
  accountLabel?: string | null;
  clientName?: string | null;
};

export type UserSubscription = {
  id: string;
  status: "trial" | "active" | "expired" | "needs_upgrade";
  startsAt: string;
  endsAt: string | null;
  planName: string | null;
  planPriceUsd: number | null;
  trialEndsAt: string;
};

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  trialEndsAt: string;
  subscriptionStatus: string | null;
  planName: string | null;
  accountsCount: number;
};

export type AdminTradingAccountRow = {
  id: string;
  clientName: string;
  clientEmail: string;
  platform: "MT4" | "MT5";
  brokerName: string;
  accountIdMasked: string;
  leverage: string;
  balance: number;
  accountType: "Demo" | "Live";
  status: "pending" | "active" | "rejected" | "stopped";
  createdAt: string;
};

export type AdminLinkRequestRow = {
  id: string;
  clientName: string;
  strategyName: string;
  accountLabel: string;
  riskPercent: number;
  status: "pending" | "active" | "paused" | "stopped";
  createdAt: string;
};

export type AdminActivityRow = {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
};

export type AdminOverviewStats = {
  usersCount: number;
  activeStrategiesCount: number;
  activePlansCount: number;
  averageRating: number;
  pendingRequestsToday: number;
};
