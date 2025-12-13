import mongoose from 'mongoose';

const purchaseSchema = new mongoose.Schema(
    {
        supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
        products: [
            {
                product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
                quantity: { type: Number, required: true },
                costPrice: { type: Number, required: true }, // Cost per unit at time of purchase
            }
        ],
        totalAmount: { type: Number, required: true },
        status: { type: String, enum: ['Pending', 'Received', 'Cancelled'], default: 'Received' },
        notes: { type: String },
    },
    { timestamps: true }
);

export default mongoose.model('Purchase', purchaseSchema);
