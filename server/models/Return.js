import mongoose from 'mongoose';

const returnSchema = new mongoose.Schema(
    {
        originalSale: { type: mongoose.Schema.Types.ObjectId, ref: 'Sale', required: true },
        products: [
            {
                product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
                quantity: { type: Number, required: true },
                reason: { type: String, default: 'Defective' }
            }
        ],
        refundAmount: { type: Number, required: true },
        customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' }, // Optional logic if identifying customer
    },
    { timestamps: true }
);

export default mongoose.model('Return', returnSchema);
