import Database from 'better-sqlite3';
import { PerformanceData, PortfolioSummary } from '../types';
import path from 'path';
import fs from 'fs';

export class DatabaseService {
  private db: Database.Database;

  constructor(dbPath: string) {
    // Ensure data directory exists
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(dbPath);
    this.initTables();
  }

  private initTables(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS portfolio_snapshots (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        total_value REAL,
        total_cost REAL,
        total_pnl REAL,
        total_pnl_percent REAL,
        cash_balance REAL,
        positions_json TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_timestamp ON portfolio_snapshots(timestamp);
    `);
  }

  /**
   * Save portfolio snapshot
   */
  saveSnapshot(summary: PortfolioSummary): void {
    const stmt = this.db.prepare(`
      INSERT INTO portfolio_snapshots
      (total_value, total_cost, total_pnl, total_pnl_percent, cash_balance, positions_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      summary.totalValue,
      summary.totalCost,
      summary.totalPnL,
      summary.totalPnLPercent,
      summary.cashBalance,
      JSON.stringify(summary.positions)
    );
  }

  /**
   * Get performance history
   */
  getPerformanceHistory(days: number = 30): PerformanceData[] {
    const stmt = this.db.prepare(`
      SELECT
        DATE(timestamp) as date,
        AVG(total_value) as value,
        AVG(total_pnl) as pnl,
        AVG(total_pnl_percent) as pnl_percent
      FROM portfolio_snapshots
      WHERE timestamp >= datetime('now', '-' || ? || ' days')
      GROUP BY DATE(timestamp)
      ORDER BY date ASC
    `);

    const rows = stmt.all(days) as any[];

    return rows.map(row => ({
      date: row.date,
      value: row.value,
      pnl: row.pnl,
      pnlPercent: row.pnl_percent,
    }));
  }

  /**
   * Get latest snapshot
   */
  getLatestSnapshot(): any | null {
    const stmt = this.db.prepare(`
      SELECT * FROM portfolio_snapshots
      ORDER BY timestamp DESC
      LIMIT 1
    `);

    return stmt.get();
  }

  close(): void {
    this.db.close();
  }
}
