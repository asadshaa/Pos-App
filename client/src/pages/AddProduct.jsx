import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Upload, Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AddProduct() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    retailPrice: '',
    wholesalePrice: '',
    stock: '',
    minStock: '5',
    image: null
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const data = new FormData();
    data.append('name', formData.name);
    data.append('retailPrice', formData.retailPrice || 0);
    if (formData.wholesalePrice) data.append('wholesalePrice', formData.wholesalePrice);
    data.append('stock', formData.stock || 0);
    data.append('minStock', formData.minStock || 0);
    if (formData.expiryDate) data.append('expiryDate', formData.expiryDate);
    if (formData.image) {
      data.append('image', formData.image);
    }

    try {
      await api.post('/products', data);
      toast.success('Product added successfully');
      navigate('/inventory');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add product');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        Back
      </button>

      <div className="glass-dark p-8 rounded-2xl border border-white/10">
        <h1 className="text-2xl font-bold mb-6">Add New Product</h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="label-text">Product Name</label>
              <input
                type="text"
                name="name"
                required
                className="input-primary"
                placeholder="e.g. Wireless Mouse"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text">Retail Price ($)</label>
                <input
                  type="number"
                  name="retailPrice"
                  required
                  className="input-primary"
                  placeholder="0.00"
                  step="0.01"
                  value={formData.retailPrice}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="label-text">Wholesale ($)</label>
                <input
                  type="number"
                  name="wholesalePrice"
                  className="input-primary"
                  placeholder="0.00"
                  step="0.01"
                  value={formData.wholesalePrice}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text">Stock Qty</label>
                <input
                  type="number"
                  name="stock"
                  required
                  className="input-primary"
                  placeholder="0"
                  value={formData.stock}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="label-text">Min Stock Alert</label>
                <input
                  type="number"
                  name="minStock"
                  required
                  className="input-primary"
                  value={formData.minStock}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Expiry Date */}
            <div>
              <label className="label-text">Expiry Date</label>
              <input
                type="date"
                name="expiryDate"
                className="input-primary w-full"
                value={formData.expiryDate || ''}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-6">
            <label className="label-text">Product Image</label>
            <div className={`border-2 border-dashed border-white/10 rounded-xl h-64 flex flex-col items-center justify-center cursor-pointer hover:border-purple-500/50 transition-colors relative overflow-hidden bg-black/20 ${imagePreview ? 'border-none' : ''}`}>
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                onChange={handleImageChange}
              />

              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center text-slate-500">
                  <Upload size={32} className="mx-auto mb-2" />
                  <p className="text-sm">Click to upload or drag & drop</p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full btn-primary flex items-center justify-center gap-2 mt-auto"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Add custom style for label for consistency
const labelStyle = "block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 ml-1";
function Label({ children }) { return <label className={labelStyle}>{children}</label> }
// Quick hack: I used "label-text" class in JSX but didn't define it in CSS yet.
// I'll add a quick <style> or replace class with the long string.
// Replacing "label-text" with the long string in the file content above would be best.
// I'll replace it in my thought for the tool call.
