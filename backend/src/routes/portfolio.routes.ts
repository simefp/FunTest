import { Router } from 'express';
import { PortfolioController } from '../controllers/portfolio.controller';

const router = Router();

router.get('/summary', PortfolioController.getSummary);
router.get('/enriched', PortfolioController.getEnrichedPortfolio);
router.get('/performance', PortfolioController.getPerformance);
router.get('/status', PortfolioController.getStatus);

export default router;
