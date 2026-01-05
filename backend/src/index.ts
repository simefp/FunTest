import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import { config } from './config';
import portfolioRoutes from './routes/portfolio.routes';

const app: Express = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/portfolio', portfolioRoutes);

// Error handling
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

// Start server
app.listen(config.port, () => {
  console.log(`
╔════════════════════════════════════════════╗
║   IBKR-SWS Portfolio API Server Started    ║
╚════════════════════════════════════════════╝

🚀 Server running on: http://localhost:${config.port}
🌍 Environment: ${config.nodeEnv}
📊 IBKR Gateway: ${config.ibkr.gatewayUrl}
💾 Database: ${config.db.path}

Available endpoints:
  GET /health
  GET /api/portfolio/status
  GET /api/portfolio/summary
  GET /api/portfolio/enriched
  GET /api/portfolio/performance?days=30
  `);
});
