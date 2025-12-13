import express from 'express';
import { createExpense, getExpenses, deleteExpense, getAccountingStats } from '../controllers/expenseController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(adminOnly);

router.post('/', createExpense);
router.get('/', getExpenses);
router.get('/stats', getAccountingStats);
router.delete('/:id', deleteExpense);

export default router;
