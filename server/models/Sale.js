import mongoose from 'mongoose';

const saleSchema = new mongoose.Schema(
  {
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
        },
        quantity: Number,
        price: Number,
        cost: Number,
      },
    ],
    subtotal: Number,
    tax: Number,
    total: Number,
    profit: Number,
    cashier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

const Sale = mongoose.model('Sale', saleSchema);
export default Sale; // ✅ ES module default export
