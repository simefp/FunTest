import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',

  ibkr: {
    accountId: process.env.IBKR_ACCOUNT_ID || '',
    gatewayUrl: process.env.IBKR_GATEWAY_URL || 'https://localhost:5000/v1/api',
    username: process.env.IBKR_USERNAME,
    password: process.env.IBKR_PASSWORD,
  },

  db: {
    path: process.env.DB_PATH || path.join(__dirname, '../../data/portfolio.db'),
  },
};
