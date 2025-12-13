import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Save, ArrowLeft, Upload } from 'lucide-react';

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        retailPrice: '',
        wholesalePrice: '',
        stock: '',
        minStock: '',
        expiryDate: '',
    });
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState('');

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        try {
            const { data } = await api.get('/products');
            const product = data.find(p => p._id === id);
            if (product) {
                setFormData({
                    name: product.name,
                    retailPrice: product.retailPrice,
                    wholesalePrice: product.wholesalePrice,
                    stock: product.stock,
                    minStock: product.minStock,
                    expiryDate: product.expiryDate ? new Date(product.expiryDate).toISOString().split('T')[0] : '', // Format for date input
                });
                if (product.image) {
                    setPreview(`http://localhost:5000${product.image}`);
                }
            }
            setLoading(false);
        } catch (error) {
            toast.error('Failed to load product');
            navigate('/inventory');
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('name', formData.name);
        data.append('retailPrice', formData.retailPrice || 0);
        if (formData.wholesalePrice) data.append('wholesalePrice', formData.wholesalePrice);
        data.append('stock', formData.stock || 0);
        data.append('minStock', formData.minStock || 0);
        if (formData.expiryDate) data.append('expiryDate', formData.expiryDate);
        if (image) data.append('image', image);

        try {
            await api.put(`/products/${id}`, data);
            toast.success('Product Updated Successfully');
            navigate('/inventory');
        } catch (error) {
            console.error(error);
            toast.error('Failed to update product');
        }
    };

    if (loading) return <div className="text-white p-6">Loading...</div>;

    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            <button
                onClick={() => navigate('/inventory')}
                className="text-gray-400 hover:text-white mb-6 flex items-center gap-2"
            >
                <ArrowLeft size={20} /> Back to Inventory
            </button>

            <div className="glass-dark p-8 rounded-2xl border border-white/10">
                <h1 className="text-3xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
                    Edit Product
                </h1>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Image Upload */}
                    <div className="flex justify-center mb-8">
                        <div className="relative group cursor-pointer w-40 h-40 rounded-2xl overflow-hidden border-2 border-dashed border-white/20 hover:border-purple-500 transition-colors bg-white/5">
                            {preview ? (
                                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                    <Upload size={32} />
                                    <span className="text-xs mt-2">Upload Image</span>
                                </div>
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <span className="text-white text-sm font-medium">Change Image</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="label-text">Product Name</label>
                            <input
                                type="text"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="label-text">Retail Price ($)</label>
                            <input
                                type="number"
                                step="0.01"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                                value={formData.retailPrice}
                                onChange={(e) => setFormData({ ...formData, retailPrice: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="label-text">Wholesale Price ($)</label>
                            <input
                                type="number"
                                step="0.01"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                                value={formData.wholesalePrice}
                                onChange={(e) => setFormData({ ...formData, wholesalePrice: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="label-text">Expiry Date</label>
                            <input
                                type="date"
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all [color-scheme:dark]"
                                value={formData.expiryDate}
                                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="label-text">Current Stock</label>
                            <input
                                type="number"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="label-text">Minimum Stock Alert</label>
                            <input
                                type="number"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                                value={formData.minStock}
                                onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="pt-6">
                        <button
                            type="submit"
                            className="w-full btn-primary py-4 text-lg font-semibold shadow-xl shadow-purple-900/20 flex items-center justify-center gap-2"
                        >
                            <Save size={20} />
                            Update Product
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProduct;
