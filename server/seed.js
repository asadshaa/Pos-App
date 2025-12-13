import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';
import Sale from './models/Sale.js';

dotenv.config();

const sampleProducts = [
    { name: 'Mechanical Keyboard', retailPrice: 120.00, wholesalePrice: 80.00, stock: 50, minStock: 10, sku: 'PROD-001' },
    { name: 'Wireless Mouse', retailPrice: 45.99, wholesalePrice: 25.00, stock: 100, minStock: 15, sku: 'PROD-002' },
    { name: 'Gaming Monitor 24"', retailPrice: 250.00, wholesalePrice: 180.00, stock: 20, minStock: 5, sku: 'PROD-003' },
    { name: 'USB-C Hub', retailPrice: 35.50, wholesalePrice: 15.00, stock: 200, minStock: 20, sku: 'PROD-004' },
    { name: 'Noise Cancelling Headphones', retailPrice: 299.99, wholesalePrice: 200.00, stock: 15, minStock: 5, sku: 'PROD-005' },
];

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Clear Data
        await User.deleteMany({});
        await Product.deleteMany({});
        await Sale.deleteMany({});
        console.log('🗑️ Cleared Database');

        // Create Users
        const admin = new User({ name: 'Admin User', email: 'admin@pos.com', role: 'admin', isVerified: true });
        await admin.setPassword('123456');
        await admin.save();

        const cashier = new User({ name: 'Cashier One', email: 'cashier@pos.com', role: 'cashier', isVerified: true });
        await cashier.setPassword('123456');
        await cashier.save();

        console.log('👥 Created Users: admin@pos.com / 123456');

        // Create Products
        await Product.insertMany(sampleProducts);
        console.log(`📦 Created ${sampleProducts.length} Products`);

        console.log('🌱 Seeding Complete!');
        process.exit();
    } catch (err) {
        console.error('❌ Seeding Failed:', err);
        process.exit(1);
    }
};

seed();
