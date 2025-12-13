import Shift from '../models/Shift.js';
import Sale from '../models/Sale.js';

// Check for active shift
export const getActiveShift = async (req, res) => {
    try {
        const shift = await Shift.findOne({ cashier: req.user._id, status: 'Open' });
        res.json(shift || null);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Start Shift
export const startShift = async (req, res) => {
    try {
        const { startCash } = req.body;

        // Check if already open
        const existing = await Shift.findOne({ cashier: req.user._id, status: 'Open' });
        if (existing) return res.status(400).json({ error: 'Shift already open' });

        const shift = new Shift({
            cashier: req.user._id,
            startTime: new Date(),
            startCash,
            status: 'Open'
        });

        await shift.save();
        res.status(201).json(shift);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Close Shift
export const closeShift = async (req, res) => {
    try {
        const { shiftId, actualCash, notes } = req.body;
        const shift = await Shift.findById(shiftId);
        if (!shift) return res.status(404).json({ error: 'Shift not found' });
        if (shift.status === 'Closed') return res.status(400).json({ error: 'Shift already closed' });

        // Calculate Sales during shift
        const sales = await Sale.find({
            cashier: shift.cashier,
            createdAt: { $gte: shift.startTime }
        });

        // Total Revenue from Sales (Cash + Card + etc). 
        // Ideally we only count CASH sales for cash drawer, but for now we sum 'total'.
        // NOTE: If paymentMethod field existed, we'd filter by 'Cash'. 
        // Assuming 'total' implies cash flow for this MVP.
        const salesTotal = sales.reduce((acc, curr) => acc + curr.total, 0);

        const expectedCash = shift.startCash + salesTotal;
        const discrepancy = actualCash - expectedCash;

        shift.endTime = new Date();
        shift.endCash = actualCash;
        shift.expectedCash = expectedCash;
        shift.discrepancy = discrepancy;
        shift.status = 'Closed';
        shift.notes = notes;

        await shift.save();

        res.json(shift); // Return report
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to close shift' });
    }
};
