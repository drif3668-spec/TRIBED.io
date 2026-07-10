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
