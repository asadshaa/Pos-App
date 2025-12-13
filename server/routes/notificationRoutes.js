import express from 'express';
import { getNotifications, markRead } from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // All authenticated users can see notifications? Or Admin only?
// Requirements say alerts for stock/expiry -> mostly Admin/Manager.
// Cashier might need low stock alert too? Let's allow both but maybe filter?
// For now, simplify: all auth users see alerts.

router.get('/', getNotifications);
router.put('/read', markRead);

export default router;
