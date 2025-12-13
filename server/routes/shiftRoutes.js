import express from 'express';
import { getActiveShift, startShift, closeShift } from '../controllers/shiftController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/active', getActiveShift);
router.post('/start', startShift);
router.post('/close', closeShift);

export default router;
