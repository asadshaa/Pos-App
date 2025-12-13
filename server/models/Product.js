import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, unique: true },
    retailPrice: { type: Number, required: true },
    wholesalePrice: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    minStock: { type: Number, default: 5 },
    image: { type: String, default: "" },
    expiryDate: { type: Date }, // Phase 2: Expiry tracking
  },
  { timestamps: true }
);

productSchema.pre('save', async function () {
  if (this.sku) return;

  const lastProduct = await mongoose.model('Product').findOne().sort({ sku: -1 });
  let nextNumber = 1;
  if (lastProduct && lastProduct.sku) {
    const lastNumber = parseInt(lastProduct.sku.split('-')[1]);
    if (!isNaN(lastNumber)) nextNumber = lastNumber + 1;
  }
  this.sku = `PROD-${String(nextNumber).padStart(3, '0')}`;
});

const Product = mongoose.model('Product', productSchema);
export default Product; // ✅ default export
