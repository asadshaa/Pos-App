import express from 'express';
import { createSale, getSales, getDashboardStats } from '../controllers/saleController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createSale);
router.get('/', protect, getSales); // Admin or Cashier can view history (maybe restrict cashier to own?) - Requirement says "Sales History", implies global or filtered. I'll allow both.
router.get('/dashboard-stats', protect, adminOnly, getDashboardStats);

export default router;
