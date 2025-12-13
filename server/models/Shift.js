import mongoose from 'mongoose';

const shiftSchema = new mongoose.Schema(
    {
        cashier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        startTime: { type: Date, required: true },
        endTime: { type: Date },
        startCash: { type: Number, required: true },
        endCash: { type: Number },
        expectedCash: { type: Number }, // Calculated by system
        actualCash: { type: Number },   // Input by user
        discrepancy: { type: Number },
        status: { type: String, enum: ['Open', 'Closed'], default: 'Open' },
        notes: { type: String }
    },
    { timestamps: true }
);

export default mongoose.model('Shift', shiftSchema);
