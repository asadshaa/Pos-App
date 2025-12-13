import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Users, Plus, Star, Phone, Search } from 'lucide-react';

export default function Customers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', phone: '', email: '', address: '' });

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const { data } = await api.get('/customers');
            setCustomers(data);
        } catch (error) {
            toast.error('Failed to load customers');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/customers', formData);
            toast.success('Customer Added');
            setShowModal(false);
            setFormData({ name: '', phone: '', email: '', address: '' });
            fetchCustomers();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to add customer');
        }
    };

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm)
    );

    if (loading) return <div className="p-6 text-white">Loading CRM...</div>;

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <Users className="w-8 h-8 text-purple-400" /> Customer Relationship Management
                </h1>
                <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                    <Plus size={20} /> Add Customer
                </button>
            </div>

            <div className="glass-dark p-4 rounded-xl border border-white/10 flex items-center gap-3">
                <Search className="text-slate-400" size={20} />
                <input
                    placeholder="Search by Name or Phone..."
                    className="bg-transparent text-white w-full outline-none"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCustomers.map(c => (
                    <div key={c._id} className="glass-dark p-6 rounded-xl border border-white/10 hover:border-purple-500/50 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-xl font-bold">{c.name}</h3>
                                <p className="text-slate-400 flex items-center gap-2 text-sm mt-1">
                                    <Phone size={14} /> {c.phone}
                                </p>
                            </div>
                            <div className="text-right">
                                <div className="flex items-center gap-1 text-yellow-400 font-bold">
                                    <Star size={16} fill="currentColor" /> {c.loyaltyPoints} pts
                                </div>
                                <p className="text-xs text-slate-500 mt-1">Spent: ${c.totalSpent.toFixed(2)}</p>
                            </div>
                        </div>
                        {c.email && <p className="text-sm text-slate-400 mb-1">{c.email}</p>}
                        {c.address && <p className="text-sm text-slate-500 truncate">{c.address}</p>}
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="glass-dark p-8 rounded-2xl border border-white/10 w-full max-w-md">
                        <h2 className="text-2xl font-bold mb-6">Add New Customer</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input
                                placeholder="Full Name" required
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                            <input
                                placeholder="Phone Number" required
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            />
                            <input
                                placeholder="Email (Optional)" type="email"
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                            />
                            <input
                                placeholder="Address (Optional)"
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500"
                                value={formData.address}
                                onChange={e => setFormData({ ...formData, address: e.target.value })}
                            />
                            <div className="flex gap-4 mt-6">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 p-3 rounded-lg bg-white/10 hover:bg-white/20">Cancel</button>
                                <button type="submit" className="flex-1 p-3 rounded-lg bg-purple-600 hover:bg-purple-700 font-bold">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
