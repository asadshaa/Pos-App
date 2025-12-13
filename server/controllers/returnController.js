import Return from '../models/Return.js';
import Sale from '../models/Sale.js';
import Product from '../models/Product.js';
import Customer from '../models/Customer.js';

// Process Return
export const createReturn = async (req, res) => {
    try {
        const { saleId, products, reason } = req.body;

        const sale = await Sale.findById(saleId).populate('customer');
        if (!sale) return res.status(404).json({ error: 'Sale not found' });

        let refundAmount = 0;

        // 1. Calculate Refund & Restore Stock
        // Note: This logic assumes simple full refund of current retail price or original price.
        // For simplicity, we'll verify items against original sale if possible, or just trust admin input.
        // Ideally we match `sale.products` but here we'll iterate input products.

        for (const item of products) {
            // Find product price in original sale (if strictly enforcing) or current price
            // Simplified: use passed price or fetch product
            const product = await Product.findById(item.product);
            if (product) {
                refundAmount += (product.retailPrice * item.quantity); // Approximate

                // RESTOCK
                product.stock += item.quantity;
                await product.save();
            }
        }

        // 2. Create Return Record
        const newReturn = new Return({
            originalSale: saleId,
            products,
            refundAmount,
            customer: sale.customer?._id,
            reason
        });
        await newReturn.save();

        // 3. Deduct Loyalty Points if applicable (1 point per $10 spent example logic)
        if (sale.customer) {
            const pointsToDeduct = Math.floor(refundAmount / 10);
            await Customer.findByIdAndUpdate(sale.customer._id, {
                $inc: { loyaltyPoints: -pointsToDeduct, totalSpent: -refundAmount }
            });
        }

        res.status(201).json(newReturn);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to process return' });
    }
};

export const getReturns = async (req, res) => {
    try {
        const returns = await Return.find()
            .populate('originalSale')
            .populate('products.product', 'name sku')
            .sort({ createdAt: -1 });
        res.json(returns);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
