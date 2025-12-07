import { useState } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

export default function AddProduct() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    retailPrice: '',
    wholesalePrice: '',
    stock: '',
    minStock: '',
  });

  const [image, setImage] = useState(null); // ✅ store image file
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // handle text/number input changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // handle file input
  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name || !form.retailPrice) {
      return setError('Name and Retail Price are required');
    }

    try {
      setLoading(true);

      // ✅ Use FormData for multipart/form-data
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('retailPrice', form.retailPrice);
      formData.append('wholesalePrice', form.wholesalePrice || 0);
      formData.append('stock', form.stock || 0);
      formData.append('minStock', form.minStock || 5);
      if (image) formData.append('image', image);

      await api.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigate('/inventory'); // go back to inventory page
    } catch (err) {
      console.error(err);
      setError('Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Add New Product</h1>

      {error && (
        <p className="mb-4 p-2 text-red-600 bg-red-100 rounded">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="name"
          placeholder="Product Name"
          className="w-full border px-3 py-2 rounded"
          onChange={handleChange}
        />

        <input
          type="number"
          name="retailPrice"
          placeholder="Retail Price"
          className="w-full border px-3 py-2 rounded"
          onChange={handleChange}
        />

        <input
          type="number"
          name="wholesalePrice"
          placeholder="Wholesale Price"
          className="w-full border px-3 py-2 rounded"
          onChange={handleChange}
        />

        <input
          type="number"
          name="stock"
          placeholder="Initial Stock"
          className="w-full border px-3 py-2 rounded"
          onChange={handleChange}
        />

        <input
          type="number"
          name="minStock"
          placeholder="Minimum Stock Alert Level"
          className="w-full border px-3 py-2 rounded"
          onChange={handleChange}
        />

        {/* ✅ IMAGE UPLOAD */}
        <input
          type="file"
          name="image"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full border px-3 py-2 rounded"
        />

        <button
          disabled={loading}
          className="w-full bg-black text-white py-2 rounded hover:bg-gray-800"
        >
          {loading ? 'Saving...' : 'Add Product'}
        </button>
      </form>
    </div>
  );
}
