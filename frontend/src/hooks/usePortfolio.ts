import { useState, useEffect, useCallback } from 'react';
import { portfolioApi } from '../services/api';
import { PortfolioSummary, PerformanceData } from '../types';

export function usePortfolio() {
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [performance, setPerformance] = useState<PerformanceData[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkStatus = useCallback(async () => {
    try {
      const response = await portfolioApi.getStatus();
      if (response.success && response.data) {
        setIsConnected(response.data.connected);
      }
    } catch (err: any) {
      console.error('Status check failed:', err);
      setIsConnected(false);
    }
  }, []);

  const fetchPortfolio = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await portfolioApi.getEnrichedPortfolio();
      if (response.success && response.data) {
        setPortfolio(response.data);
      } else {
        setError(response.error || 'Failed to fetch portfolio');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch portfolio');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPerformance = useCallback(async (days: number = 30) => {
    try {
      const response = await portfolioApi.getPerformance(days);
      if (response.success && response.data) {
        setPerformance(response.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch performance:', err);
    }
  }, []);

  const refresh = useCallback(async () => {
    await Promise.all([
      checkStatus(),
      fetchPortfolio(),
      fetchPerformance(),
    ]);
  }, [checkStatus, fetchPortfolio, fetchPerformance]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    portfolio,
    performance,
    isConnected,
    loading,
    error,
    refresh,
  };
}
