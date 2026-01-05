import axios from 'axios';
import { PortfolioSummary, PerformanceData, ApiResponse } from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

export const portfolioApi = {
  async getStatus() {
    const response = await api.get<ApiResponse<{ connected: boolean; timestamp: string }>>('/portfolio/status');
    return response.data;
  },

  async getSummary() {
    const response = await api.get<ApiResponse<PortfolioSummary>>('/portfolio/summary');
    return response.data;
  },

  async getEnrichedPortfolio() {
    const response = await api.get<ApiResponse<PortfolioSummary>>('/portfolio/enriched');
    return response.data;
  },

  async getPerformance(days: number = 30) {
    const response = await api.get<ApiResponse<PerformanceData[]>>('/portfolio/performance', {
      params: { days },
    });
    return response.data;
  },
};
