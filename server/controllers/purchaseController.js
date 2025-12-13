import Purchase from '../models/Purchase.js';
import Product from '../models/Product.js';

// Get All Purchases
export const getPurchases = async (req, res) => {
    try {
        const purchases = await Purchase.find()
            .populate('supplier', 'name')
            .populate('products.product', 'name sku')
            .sort({ createdAt: -1 });
        res.json(purchases);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Create Purchase
export const createPurchase = async (req, res) => {
    try {
        const { supplier, products, totalAmount, status, notes } = req.body;

        const purchase = new Purchase({
            supplier,
            products,
            totalAmount,
            status,
            notes
        });

        await purchase.save();

        // If status is Received, update product stock
        if (status === 'Received') {
            for (const item of products) {
                await Product.findByIdAndUpdate(item.product, {
                    $inc: { stock: Number(item.quantity) }
                });
            }
        }

        res.status(201).json(purchase);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create purchase' });
    }
};
