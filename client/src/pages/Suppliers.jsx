import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Truck } from 'lucide-react';

const Suppliers = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', contact: '', email: '', address: '' });

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const fetchSuppliers = async () => {
        try {
            const { data } = await api.get('/suppliers');
            setSuppliers(data);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load suppliers');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/suppliers', formData);
            toast.success('Supplier added');
            setShowModal(false);
            setFormData({ name: '', contact: '', email: '', address: '' });
            fetchSuppliers();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to add supplier');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await api.delete(`/suppliers/${id}`);
            toast.success('Supplier deleted');
            fetchSuppliers();
        } catch (error) {
            toast.error('Failed to delete supplier');
        }
    };

    if (loading) return <div className="text-white p-6">Loading Suppliers...</div>;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                    <Truck className="w-8 h-8" /> Suppliers
                </h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Add Supplier
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {suppliers.map((s) => (
                    <div key={s._id} className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-xl">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold text-white">{s.name}</h3>
                            <button onClick={() => handleDelete(s._id)} className="text-red-400 hover:text-red-300">
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-2 text-gray-300">
                            <p><span className="text-gray-500">Contact:</span> {s.contact}</p>
                            <p><span className="text-gray-500">Email:</span> {s.email || 'N/A'}</p>
                            <p><span className="text-gray-500">Address:</span> {s.address || 'N/A'}</p>
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-gray-900 border border-white/10 p-8 rounded-2xl w-full max-w-md">
                        <h2 className="text-2xl font-bold text-white mb-6">Add New Supplier</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input
                                placeholder="Supplier Name"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-purple-500 outline-none"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                            <input
                                placeholder="Contact Number"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-purple-500 outline-none"
                                value={formData.contact}
                                onChange={e => setFormData({ ...formData, contact: e.target.value })}
                            />
                            <input
                                placeholder="Email"
                                type="email"
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-purple-500 outline-none"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                            />
                            <textarea
                                placeholder="Address"
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-purple-500 outline-none"
                                value={formData.address}
                                onChange={e => setFormData({ ...formData, address: e.target.value })}
                            />
                            <div className="flex gap-4 mt-6">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-white/5 text-white p-3 rounded-xl">Cancel</button>
                                <button type="submit" className="flex-1 bg-purple-600 text-white p-3 rounded-xl font-bold">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Suppliers;
