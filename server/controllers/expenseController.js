import Expense from '../models/Expense.js';
import Sale from '../models/Sale.js';

// Create Expense
export const createExpense = async (req, res) => {
    try {
        const expense = new Expense(req.body);
        await expense.save();
        res.status(201).json(expense);
    } catch (err) {
        res.status(500).json({ error: 'Failed to create expense' });
    }
};

// Get All Expenses
export const getExpenses = async (req, res) => {
    try {
        const expenses = await Expense.find().sort({ date: -1 });
        res.json(expenses);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch expenses' });
    }
};

// Delete Expense
export const deleteExpense = async (req, res) => {
    try {
        await Expense.findByIdAndDelete(req.params.id);
        res.json({ message: 'Expense deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete expense' });
    }
};

// Accounting Stats (Profit/Loss, Ledger Summary)
export const getAccountingStats = async (req, res) => {
    try {
        // 1. Total Expenses
        const allExpenses = await Expense.find();
        const totalExpenses = allExpenses.reduce((acc, curr) => acc + curr.amount, 0);

        // 2. Total Revenue (Sales)
        const allSales = await Sale.find();
        const totalRevenue = allSales.reduce((acc, curr) => acc + curr.total, 0);
        const totalCostOfGoods = allSales.reduce((acc, curr) => {
            const saleCost = curr.products.reduce((sAcc, p) => sAcc + (p.cost * p.quantity), 0);
            return acc + saleCost;
        }, 0);

        // 3. Net Profit = Revenue - (COGS + Expenses)
        // Note: 'Profit' field in Sale usually tracks Revenue - COGS.
        // So Net Profit = Gross Profit (from sales) - Expenses
        const grossProfit = allSales.reduce((acc, curr) => acc + (curr.profit || 0), 0);
        const netProfit = grossProfit - totalExpenses;

        const unpaidExpenses = allExpenses
            .filter(e => e.status === 'unpaid' || e.status === 'pending')
            .reduce((acc, curr) => acc + curr.amount, 0);

        // Daily Ledger (Last 30 Days) - Simplified
        // Group Sales and Expenses by Date
        // This is complex for a quick summary, so we just return totals for now.

        res.json({
            totalRevenue,
            totalCostOfGoods,
            grossProfit,
            totalExpenses,
            netProfit,
            unpaidExpenses
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get accounting stats' });
    }
};
