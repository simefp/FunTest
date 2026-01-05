import React from 'react';
import { Card } from './Card';
import { PositionsTable } from './PositionsTable';
import { PerformanceChart } from './PerformanceChart';
import { usePortfolio } from '../hooks/usePortfolio';
import { formatCurrency, formatPercent } from '../utils/formatters';

export function Dashboard() {
  const { portfolio, performance, isConnected, loading, error, refresh } = usePortfolio();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading portfolio data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
          <div className="text-red-600 text-center mb-4">
            <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 text-center mb-2">
            Connection Error
          </h2>
          <p className="text-gray-600 text-center mb-4">{error}</p>
          <button
            onClick={refresh}
            className="w-full bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!portfolio) {
    return null;
  }

  const trend = portfolio.totalPnL >= 0 ? 'up' : 'down';

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                IBKR Portfolio Analyzer
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Last updated: {new Date(portfolio.lastUpdated).toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`h-3 w-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              <button
                onClick={refresh}
                className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition flex items-center gap-2"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card
            title="Total Value"
            value={formatCurrency(portfolio.totalValue)}
            subtitle={`Cash: ${formatCurrency(portfolio.cashBalance)}`}
          />
          <Card
            title="Total Cost"
            value={formatCurrency(portfolio.totalCost)}
            subtitle={`${portfolio.positions.length} positions`}
          />
          <Card
            title="Unrealized P&L"
            value={formatCurrency(portfolio.totalPnL)}
            subtitle={formatPercent(portfolio.totalPnLPercent)}
            trend={trend}
          />
          <Card
            title="Total Assets"
            value={formatCurrency(portfolio.totalValue + portfolio.cashBalance)}
            subtitle="Portfolio + Cash"
          />
        </div>

        {/* Performance Chart */}
        <div className="mb-8">
          <PerformanceChart data={performance} />
        </div>

        {/* Positions Table */}
        <PositionsTable positions={portfolio.positions} />
      </main>
    </div>
  );
}
