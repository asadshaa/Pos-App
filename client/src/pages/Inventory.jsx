import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Plus, Trash2, Edit, Search, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

import { Package, Download, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter(p => p._id !== id));
      toast.success('Product deleted');
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  // Export to Excel
  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(products.map(p => ({
      Name: p.name,
      SKU: p.sku,
      'Retail Price': p.retailPrice,
      'Wholesale Price': p.wholesalePrice,
      Stock: p.stock,
      'Min Stock': p.minStock,
      'Expiry Date': p.expiryDate ? new Date(p.expiryDate).toLocaleDateString() : ''
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inventory");
    XLSX.writeFile(wb, "Inventory.xlsx");
    toast.success('Inventory Exported');
  };

  // Import from Excel (Simplified Add)
  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        // Simple bulk add loop
        let addedCount = 0;
        for (const row of data) {
          // Mapping Excel columns to DB fields might vary, expecting standardized names
          const newProduct = {
            name: row['Name'],
            sku: row['SKU'],
            retailPrice: row['Retail Price'] || 0,
            wholesalePrice: row['Wholesale Price'] || 0,
            stock: row['Stock'] || 0,
            minStock: row['Min Stock'] || 0
            // Notes: Expiry date parsing is complex, skipping for basic import
          };
          // Note: This is an unoptimized N+1 approach suitable for small batches.
          // For large scale, we'd need a bulk API endpoint.
          if (newProduct.name) {
            await api.post('/products', newProduct);
            addedCount++;
          }
        }
        toast.success(`Imported ${addedCount} products`);
        fetchProducts();
      } catch (error) {
        console.error(error);
        toast.error('Import Failed');
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = null; // Reset input
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl font-bold">Inventory</h1>
        <div className="flex gap-2">
          {/* Hidden File Input for Import */}
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleImport}
            id="import-input"
            className="hidden"
          />
          <button
            onClick={() => document.getElementById('import-input').click()}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Upload size={18} /> Import
          </button>

          <button
            onClick={handleExport}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Download size={18} /> Export
          </button>

          <Link
            to="/add-product"
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      <div className="glass-dark p-4 rounded-xl border border-white/10 flex items-center gap-3">
        <Search className="text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Search products..."
          className="bg-transparent border-none focus:outline-none text-white w-full placeholder-slate-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="glass-dark rounded-xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="p-4 font-semibold text-slate-300">Product</th>
                <th className="p-4 font-semibold text-slate-300">SKU</th>
                <th className="p-4 font-semibold text-slate-300">Price</th>
                <th className="p-4 font-semibold text-slate-300">Stock</th>
                <th className="p-4 font-semibold text-slate-300 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-400">Loading inventory...</td></tr>
              ) : filteredProducts.length === 0 ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-400">No products found.</td></tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product._id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      {product.image ? (
                        <img
                          src={`http://localhost:5000${product.image}`}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover bg-white/10"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-slate-500">
                          <Package size={20} />
                        </div>
                      )}
                      <span className="font-medium">{product.name}</span>
                    </td>
                    <td className="p-4 text-slate-400 font-mono text-sm">{product.sku}</td>
                    <td className="p-4 font-medium text-green-400">${product.retailPrice}</td>
                    <td className="p-4">
                      <div className={`flex items-center gap-2 ${product.stock <= product.minStock ? 'text-red-400' : 'text-slate-300'}`}>
                        {product.stock <= product.minStock && <AlertCircle size={14} />}
                        <span>{product.stock}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <Link
                        to={`/edit-product/${product._id}`}
                        className="p-2 inline-block hover:bg-blue-500/20 text-slate-400 hover:text-blue-400 rounded-lg transition-colors mr-2"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="p-2 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

