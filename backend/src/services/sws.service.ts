import axios from 'axios';
import { SWSStockData } from '../types';

export class SWSService {
  private baseUrl = 'https://simplywall.st';

  /**
   * Get stock data from SimplyWallStreet
   * Note: SWS doesn't have a public API, so this is a simplified version
   * that could be extended with web scraping or unofficial methods
   */
  async getStockData(symbol: string): Promise<SWSStockData> {
    try {
      // This is a placeholder implementation
      // In a real scenario, you would need to:
      // 1. Use web scraping (puppeteer/cheerio)
      // 2. Find an unofficial API endpoint
      // 3. Use a third-party service that aggregates this data

      console.log(`Fetching SWS data for ${symbol}`);

      // For now, return mock data structure
      return {
        symbol,
        score: undefined,
        value: undefined,
        future: undefined,
        past: undefined,
        health: undefined,
        dividend: undefined,
        management: undefined,
        fairValue: undefined,
        analystRating: undefined,
      };
    } catch (error) {
      console.error(`Failed to get SWS data for ${symbol}:`, error);
      return {
        symbol,
      };
    }
  }

  /**
   * Get data for multiple stocks
   */
  async getMultipleStocksData(symbols: string[]): Promise<Record<string, SWSStockData>> {
    const results: Record<string, SWSStockData> = {};

    // Fetch in parallel with rate limiting
    const chunks = this.chunkArray(symbols, 5);

    for (const chunk of chunks) {
      const promises = chunk.map(symbol => this.getStockData(symbol));
      const chunkResults = await Promise.all(promises);

      chunkResults.forEach((data, index) => {
        results[chunk[index]] = data;
      });

      // Rate limiting: wait 1 second between chunks
      if (chunks.indexOf(chunk) < chunks.length - 1) {
        await this.sleep(1000);
      }
    }

    return results;
  }

  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
