import express from 'express';
import { createReturn, getReturns } from '../controllers/returnController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getReturns);
router.post('/', createReturn);

export default router;
