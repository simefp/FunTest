import axios, { AxiosInstance } from 'axios';
import https from 'https';
import { Position, PortfolioSummary, IBKRConfig } from '../types';

export class IBKRService {
  private api: AxiosInstance;
  private accountId: string;

  constructor(config: IBKRConfig) {
    this.accountId = config.accountId;

    // Create axios instance with SSL verification disabled for localhost
    this.api = axios.create({
      baseURL: config.gatewayUrl,
      httpsAgent: new https.Agent({
        rejectUnauthorized: false,
      }),
      timeout: 30000,
    });
  }

  /**
   * Check if authenticated with IBKR Gateway
   */
  async checkAuth(): Promise<boolean> {
    try {
      const response = await this.api.get('/iserver/auth/status');
      return response.data.authenticated === true;
    } catch (error) {
      console.error('Auth check failed:', error);
      return false;
    }
  }

  /**
   * Authenticate with IBKR (if needed)
   */
  async authenticate(): Promise<void> {
    try {
      await this.api.post('/iserver/auth/ssodh/init');
    } catch (error) {
      console.error('Authentication failed:', error);
      throw new Error('Failed to authenticate with IBKR');
    }
  }

  /**
   * Get portfolio positions
   */
  async getPositions(): Promise<Position[]> {
    try {
      const isAuth = await this.checkAuth();
      if (!isAuth) {
        await this.authenticate();
      }

      const response = await this.api.get(`/portfolio/${this.accountId}/positions/0`);

      return response.data.map((pos: any) => ({
        symbol: pos.contractDesc || pos.ticker || 'UNKNOWN',
        quantity: pos.position || 0,
        averagePrice: pos.avgCost || 0,
        currentPrice: pos.mktPrice || 0,
        marketValue: pos.mktValue || 0,
        unrealizedPnL: pos.unrealizedPnL || 0,
        unrealizedPnLPercent: ((pos.unrealizedPnL || 0) / (pos.avgCost * pos.position || 1)) * 100,
        sector: pos.sector,
        assetType: pos.assetClass,
      }));
    } catch (error) {
      console.error('Failed to get positions:', error);
      throw new Error('Failed to fetch portfolio positions');
    }
  }

  /**
   * Get account summary
   */
  async getAccountSummary(): Promise<any> {
    try {
      const isAuth = await this.checkAuth();
      if (!isAuth) {
        await this.authenticate();
      }

      const response = await this.api.get(`/portfolio/${this.accountId}/summary`);
      return response.data;
    } catch (error) {
      console.error('Failed to get account summary:', error);
      throw new Error('Failed to fetch account summary');
    }
  }

  /**
   * Get complete portfolio summary
   */
  async getPortfolioSummary(): Promise<PortfolioSummary> {
    try {
      const [positions, summary] = await Promise.all([
        this.getPositions(),
        this.getAccountSummary(),
      ]);

      const totalValue = positions.reduce((sum, pos) => sum + pos.marketValue, 0);
      const totalPnL = positions.reduce((sum, pos) => sum + pos.unrealizedPnL, 0);
      const totalCost = totalValue - totalPnL;

      return {
        totalValue,
        totalCost,
        totalPnL,
        totalPnLPercent: (totalPnL / totalCost) * 100,
        cashBalance: summary?.availablefunds || 0,
        positions,
        lastUpdated: new Date(),
      };
    } catch (error) {
      console.error('Failed to get portfolio summary:', error);
      throw error;
    }
  }
}
