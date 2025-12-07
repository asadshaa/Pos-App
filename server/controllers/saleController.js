// controllers/saleController.js
import Sale from '../models/Sale.js';
import Product from '../models/Product.js';

/**
 * @desc    Add a new sale
 * @route   POST /api/sales
 * @access  Public (or private if you implement auth)
 */
export const addSale = async (req, res) => {
  try {
    const { products } = req.body; // array of { _id, quantity }

    if (!products || products.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let subtotal = 0;
    let profit = 0;

    // Map products for Sale model and calculate totals
    const saleProducts = await Promise.all(
      products.map(async (item) => {
        const product = await Product.findById(item._id);
        if (!product) throw new Error(`Product not found: ${item._id}`);

        const price = product.retailPrice;
        const cost = product.wholesalePrice || 0;

        subtotal += price * item.quantity;
        profit += (price - cost) * item.quantity;

        // Update stock
        product.stock = product.stock - item.quantity;
        await product.save();

        return {
          product: product._id,
          quantity: item.quantity,
          price,
          cost,
        };
      })
    );

    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    const sale = await Sale.create({
      products: saleProducts,
      subtotal,
      tax,
      total,
      profit,
      // cashier: req.user._id, // uncomment if using auth
    });

    // Populate product details for response
    const populatedSale = await sale.populate('products.product');

    res.status(201).json(populatedSale);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create sale', error: err.message });
  }
};

/**
 * @desc    Get all sales
 * @route   GET /api/sales
 * @access  Public
 */
export const getSales = async (req, res) => {
  try {
    const sales = await Sale.find().populate('products.product').sort({ createdAt: -1 });
    res.status(200).json(sales);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch sales', error: err.message });
  }
};
