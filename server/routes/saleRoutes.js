// routes/saleRoutes.js
import express from 'express';
import { addSale, getSales } from '../controllers/saleController.js';

const router = express.Router();

router.post('/', addSale);       // POST /api/sales
router.get('/', getSales);       // GET /api/sales

export default router;
