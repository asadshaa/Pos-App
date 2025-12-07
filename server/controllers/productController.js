import Product from '../models/Product.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create Product
export const createProduct = async (req, res) => {
  try {
    const { name, retailPrice, stock, minStock } = req.body;
    const image = req.file ? req.file.filename : '';

    const newProduct = new Product({ name, retailPrice, stock, minStock, image });
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

// Get All Products
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// Update Product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, retailPrice, stock, minStock } = req.body;

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (req.file) {
      // Delete old image if exists
      if (product.image) fs.unlinkSync(path.join(__dirname, '../uploads', product.image));
      product.image = req.file.filename;
    }

    product.name = name ?? product.name;
    product.retailPrice = retailPrice ?? product.retailPrice;
    product.stock = stock ?? product.stock;
    product.minStock = minStock ?? product.minStock;

    await product.save();
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update product' });
  }
};

// Delete Product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (product.image) fs.unlinkSync(path.join(__dirname, '../uploads', product.image));

    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};
