export interface Position {
  symbol: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  marketValue: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
  sector?: string;
  assetType?: string;
  sws?: SWSStockData;
}

export interface PortfolioSummary {
  totalValue: number;
  totalCost: number;
  totalPnL: number;
  totalPnLPercent: number;
  cashBalance: number;
  positions: Position[];
  lastUpdated: string;
}

export interface PerformanceData {
  date: string;
  value: number;
  pnl: number;
  pnlPercent: number;
}

export interface SWSStockData {
  symbol: string;
  score?: number;
  value?: number;
  future?: number;
  past?: number;
  health?: number;
  dividend?: number;
  management?: number;
  fairValue?: number;
  analystRating?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
