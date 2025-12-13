import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    category: {
        type: String,
        required: true,
        enum: ['Rent', 'Utilities', 'Salaries', 'Inventory', 'Maintenance', 'Marketing', 'Other']
    },
    date: { type: Date, default: Date.now },
    status: {
        type: String,
        enum: ['paid', 'unpaid', 'pending'],
        default: 'paid'
    },
    dueDate: { type: Date }, // For unpaid invoices
    receiptImage: { type: String }, // Optional path to uploaded receipt
}, { timestamps: true });

const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;
