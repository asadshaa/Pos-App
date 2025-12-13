import Customer from '../models/Customer.js';

// Get All
export const getCustomers = async (req, res) => {
    try {
        const customers = await Customer.find().sort({ totalSpent: -1 }); // VIPs first
        res.json(customers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Create
export const createCustomer = async (req, res) => {
    try {
        const customer = new Customer(req.body);
        await customer.save();
        res.status(201).json(customer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Update
export const updateCustomer = async (req, res) => {
    try {
        const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(customer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete
export const deleteCustomer = async (req, res) => {
    try {
        await Customer.findByIdAndDelete(req.params.id);
        res.json({ message: 'Customer deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
