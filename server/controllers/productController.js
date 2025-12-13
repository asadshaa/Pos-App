import Product from '../models/Product.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create Product
export const createProduct = async (req, res) => {
  try {
    const { name, retailPrice, wholesalePrice, stock, minStock, expiryDate } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '';

    const newProduct = new Product({
      name,
      retailPrice,
      wholesalePrice,
      stock,
      minStock,
      image,
      expiryDate
    });

    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    const errorMessage = `${new Date().toISOString()} - Error: ${err.message}\nStack: ${err.stack}\n\n`;
    fs.appendFileSync('error_log.txt', errorMessage);
    res.status(500).json({ error: err.message });
  }
};

// Get All Products
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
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
    const { name, retailPrice, wholesalePrice, stock, minStock, expiryDate } = req.body;

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (req.file) {
      // Delete old image if exists
      if (product.image) {
        const filename = product.image.split('/').pop();
        const fullPath = path.join(__dirname, '../uploads', filename);

        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }
      product.image = `/uploads/${req.file.filename}`;
    }

    product.name = name ?? product.name;
    product.retailPrice = retailPrice ?? product.retailPrice;
    product.wholesalePrice = wholesalePrice ?? product.wholesalePrice;
    product.stock = stock ?? product.stock;
    product.minStock = minStock ?? product.minStock;
    product.expiryDate = expiryDate ?? product.expiryDate;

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

    if (product.image) {
      const filename = product.image.split('/').pop();
      const fullPath = path.join(__dirname, '../uploads', filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }

    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};
