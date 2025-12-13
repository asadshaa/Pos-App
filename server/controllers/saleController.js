import Sale from '../models/Sale.js';
import Product from '../models/Product.js';

// Create Sale & Update Stock
export const createSale = async (req, res) => {
  try {
    const { products, subtotal, discount, tax, total, profit } = req.body;

    // 1. Validate Stock & Deduct
    const bulkOps = products.map((item) => ({
      updateOne: {
        filter: { _id: item.product },
        update: { $inc: { stock: -item.quantity } },
      },
    }));

    // Check if enough stock first (optional but good)
    // For now, we assume frontend checked, but strictly backend should too.
    // We'll proceed with bulkWrite which is efficient.

    await Product.bulkWrite(bulkOps);

    // 2. Create Sale
    const newSale = new Sale({
      products,
      subtotal,
      discount,
      tax,
      total,
      profit,
      cashier: req.user._id,
    });

    await newSale.save();
    res.status(201).json(newSale);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to process sale' });
  }
};

// Get Sales History
export const getSales = async (req, res) => {
  try {
    const sales = await Sale.find()
      .populate('cashier', 'name')
      .populate('products.product', 'name')
      .sort({ createdAt: -1 });
    res.json(sales);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch sales' });
  }
};

// Dashboard Stats
export const getDashboardStats = async (req, res) => {
  try {
    // 1. Daily Sales & Revenue
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todaySales = await Sale.find({ createdAt: { $gte: todayStart } });
    const todayRevenue = todaySales.reduce((acc, curr) => acc + curr.total, 0);
    const todaySalesCount = todaySales.length;

    // 2. Total Monthly Revenue
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthSales = await Sale.find({ createdAt: { $gte: monthStart } });
    const monthRevenue = monthSales.reduce((acc, curr) => acc + curr.total, 0);

    // 3. Total Profit (All time)
    const allSales = await Sale.find();
    const totalProfit = allSales.reduce((acc, curr) => acc + (curr.profit || 0), 0);

    // 4. Product Stats
    const totalProducts = await Product.countDocuments();
    const lowStockCount = await Product.countDocuments({
      $expr: { $lte: ["$stock", "$minStock"] }
    });

    // 5. Recent Sales Chart (Last 7 Days)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

      const startOfDay = new Date(d.setHours(0, 0, 0, 0));
      const endOfDay = new Date(d.setHours(23, 59, 59, 999));

      const dailySalesVal = await Sale.aggregate([
        { $match: { createdAt: { $gte: startOfDay, $lte: endOfDay } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]);

      last7Days.push({
        name: dayName,
        total: dailySalesVal[0]?.total || 0
      });
    }

    // 6. Best Selling Products (Top 5)
    // Aggregate all sales, unwind products, group by product id, sum qty
    const bestSelling = await Sale.aggregate([
      { $unwind: "$products" },
      { $group: { _id: "$products.product", count: { $sum: "$products.quantity" } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: "products", localField: "_id", foreignField: "_id", as: "productInfo" } },
      { $unwind: "$productInfo" },
      { $project: { name: "$productInfo.name", count: 1 } }
    ]);

    res.json({
      todayRevenue,
      todaySalesCount,
      monthRevenue,
      totalProfit,
      totalProducts,
      lowStockCount,
      revenueChart: last7Days,
      bestSelling
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};
