import { Request, Response } from 'express';
import { IBKRService } from '../services/ibkr.service';
import { SWSService } from '../services/sws.service';
import { DatabaseService } from '../services/database.service';
import { config } from '../config';

const ibkrService = new IBKRService(config.ibkr);
const swsService = new SWSService();
const dbService = new DatabaseService(config.db.path);

export class PortfolioController {
  /**
   * Get current portfolio summary
   */
  static async getSummary(req: Request, res: Response): Promise<void> {
    try {
      const summary = await ibkrService.getPortfolioSummary();

      // Save snapshot to database
      dbService.saveSnapshot(summary);

      res.json({
        success: true,
        data: summary,
      });
    } catch (error: any) {
      console.error('Error getting portfolio summary:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get portfolio summary',
      });
    }
  }

  /**
   * Get portfolio with SWS enrichment
   */
  static async getEnrichedPortfolio(req: Request, res: Response): Promise<void> {
    try {
      const summary = await ibkrService.getPortfolioSummary();

      // Get SWS data for all positions
      const symbols = summary.positions.map(p => p.symbol);
      const swsData = await swsService.getMultipleStocksData(symbols);

      // Enrich positions with SWS data
      const enrichedPositions = summary.positions.map(position => ({
        ...position,
        sws: swsData[position.symbol],
      }));

      const enrichedSummary = {
        ...summary,
        positions: enrichedPositions,
      };

      // Save snapshot
      dbService.saveSnapshot(summary);

      res.json({
        success: true,
        data: enrichedSummary,
      });
    } catch (error: any) {
      console.error('Error getting enriched portfolio:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get enriched portfolio',
      });
    }
  }

  /**
   * Get performance history
   */
  static async getPerformance(req: Request, res: Response): Promise<void> {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const history = dbService.getPerformanceHistory(days);

      res.json({
        success: true,
        data: history,
      });
    } catch (error: any) {
      console.error('Error getting performance history:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get performance history',
      });
    }
  }

  /**
   * Check IBKR connection status
   */
  static async getStatus(req: Request, res: Response): Promise<void> {
    try {
      const isAuth = await ibkrService.checkAuth();

      res.json({
        success: true,
        data: {
          connected: isAuth,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error: any) {
      console.error('Error checking status:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to check status',
      });
    }
  }
}
