import { useEffect, useState } from 'react';
import api from '../utils/api';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to fetch products', err);
      alert('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p className="p-6">Loading products...</p>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Inventory</h1>

        <a
          href="/add-product"
          className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800"
        >
          + Add Product
        </a>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border">Image</th> {/* ✅ New */}
              <th className="px-4 py-2 border">SKU</th>
              <th className="px-4 py-2 border">Name</th>
              <th className="px-4 py-2 border">Retail</th>
              <th className="px-4 py-2 border">Wholesale</th>
              <th className="px-4 py-2 border">Stock</th>
              <th className="px-4 py-2 border">Min Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr
                key={p._id}
                className={p.stock <= p.minStock ? 'bg-red-100' : ''}
              >
                {/* ✅ Image Column */}
                <td className="px-4 py-2 border">
                  {p.image ? (
                    <img
                      src={`http://localhost:5000/uploads/${p.image}`}
                      alt={p.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                  ) : (
                    <span className="text-gray-400">No Image</span>
                  )}
                </td>

                <td className="px-4 py-2 border font-mono">{p.sku}</td>
                <td className="px-4 py-2 border">{p.name}</td>
                <td className="px-4 py-2 border">Rs {p.retailPrice}</td>
                <td className="px-4 py-2 border">Rs {p.wholesalePrice}</td>
                <td className="px-4 py-2 border font-bold">{p.stock}</td>
                <td className="px-4 py-2 border">{p.minStock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
