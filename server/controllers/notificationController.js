import Notification from '../models/Notification.js';
import Product from '../models/Product.js';
import Expense from '../models/Expense.js';

// Get Notifications
export const getNotifications = async (req, res) => {
    try {
        // 1. Check for dynamic alerts (Low Stock, Expiry) and create them if missing
        // This 'polling' approach ensures latest data is captured when user checks notifications
        const lowStockProducts = await Product.find({ $expr: { $lte: ["$stock", "$minStock"] } });

        for (const p of lowStockProducts) {
            const exists = await Notification.findOne({ type: 'low_stock', message: new RegExp(p.name) });
            if (!exists) {
                await Notification.create({
                    type: 'low_stock',
                    message: `Low Stock Alert: ${p.name} (Qty: ${p.stock})`,
                });
            }
        }

        // Expiry Check (e.g. expiring in 7 days)
        const sevenDaysFromNow = new Date();
        sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

        const expiringProducts = await Product.find({
            expiryDate: { $lte: sevenDaysFromNow, $gte: new Date() }
        });

        for (const p of expiringProducts) {
            const exists = await Notification.findOne({ type: 'expiry_alert', message: new RegExp(p.name) });
            if (!exists) {
                await Notification.create({
                    type: 'expiry_alert',
                    message: `Expiry Alert: ${p.name} expires on ${new Date(p.expiryDate).toLocaleDateString()}`,
                });
            }
        }

        // 3. Unpaid Expenses Check
        // Find expenses that are 'unpaid' or 'pending' and past due (if we had due date) or just all unpaid
        const unpaidExpenses = await Expense.find({ status: { $in: ['unpaid', 'pending'] } });

        for (const e of unpaidExpenses) {
            const exists = await Notification.findOne({ type: 'unpaid_expense', message: new RegExp(e.description) });
            if (!exists) {
                await Notification.create({
                    type: 'unpaid_expense',
                    message: `Unpaid Invoice: ${e.description} - $${e.amount} (${e.status})`,
                });
            }
        }

        // 4. High Expense Alert (e.g., > $1000)
        // This should probably be triggered on creation, but polling works for now to catch up
        const highExpenses = await Expense.find({ amount: { $gte: 1000 } });
        for (const e of highExpenses) {
            // Unique identifier for this specific expense to avoid duplicate alerts for the same expense
            // We'll use the ID in the message or check creation time
            const exists = await Notification.findOne({ type: 'high_expense', message: new RegExp(e.description) });
            if (!exists) {
                await Notification.create({
                    type: 'high_expense',
                    message: `High Expense Alert: ${e.description} of $${e.amount} recorded on ${new Date(e.date).toLocaleDateString()}`,
                });
            }
        }

        // 2. Fetch all
        const notifications = await Notification.find().sort({ createdAt: -1 }).limit(20);
        const unreadCount = await Notification.countDocuments({ isRead: false });

        res.json({ notifications, unreadCount });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch notifications' });
    }
};

// Mark as Read
export const markRead = async (req, res) => {
    try {
        await Notification.updateMany({ isRead: false }, { isRead: true });
        res.json({ message: 'Marked all as read' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update notifications' });
    }
};
