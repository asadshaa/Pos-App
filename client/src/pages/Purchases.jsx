import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { ShoppingBag, Plus, Search } from 'lucide-react';

const Purchases = () => {
    const [view, setView] = useState('list'); // 'list' or 'create'
    const [purchases, setPurchases] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form State
    const [selectedSupplier, setSelectedSupplier] = useState('');
    const [purchaseCart, setPurchaseCart] = useState([]);
    const [notes, setNotes] = useState('');

    // Product Search for adding to cart
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
        fetchProducts(); // Cache products for search
    }, []);

    const fetchData = async () => {
        try {
            const [purRes, supRes] = await Promise.all([
                api.get('/purchases'),
                api.get('/suppliers')
            ]);
            setPurchases(purRes.data);
            setSuppliers(supRes.data);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/products');
            setProducts(data);
        } catch (error) { console.error(error); }
    };

    // Filter products for search
    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const addToCart = (product) => {
        const cost = prompt(`Enter Unit Cost for ${product.name}:`, product.wholesalePrice || 0);
        if (cost === null) return;
        const qty = prompt(`Enter Quantity for ${product.name}:`, 10);
        if (qty === null) return;

        setPurchaseCart([...purchaseCart, {
            product: product,
            quantity: Number(qty),
            costPrice: Number(cost)
        }]);
        setSearchTerm(''); // Clear search
    };

    const handleCreatePurchase = async () => {
        if (!selectedSupplier || purchaseCart.length === 0) {
            toast.error('Please select supplier and add products');
            return;
        }

        const payload = {
            supplier: selectedSupplier,
            products: purchaseCart.map(item => ({
                product: item.product._id,
                quantity: item.quantity,
                costPrice: item.costPrice
            })),
            totalAmount: purchaseCart.reduce((sum, item) => sum + (item.quantity * item.costPrice), 0),
            status: 'Received', // Defaulting to received for immediate stock update
            notes
        };

        try {
            await api.post('/purchases', payload);
            toast.success('Purchase Order Created & Stock Updated');
            setView('list');
            setPurchaseCart([]);
            setSelectedSupplier('');
            fetchData();
        } catch (error) {
            toast.error('Failed to create purchase');
            console.error(error);
        }
    };

    if (loading) return <div className="text-white p-6">Loading...</div>;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                    <ShoppingBag className="w-8 h-8" /> Stock Purchases
                </h1>
                {view === 'list' ? (
                    <button
                        onClick={() => setView('create')}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> New Purchase Order
                    </button>
                ) : (
                    <button
                        onClick={() => setView('list')}
                        className="bg-white/10 text-white px-4 py-2 rounded-lg"
                    >
                        Back to History
                    </button>
                )}
            </div>

            {view === 'list' ? (
                /* History View */
                <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/10 overflow-hidden">
                    <table className="w-full text-left text-gray-300">
                        <thead className="bg-black/20 text-gray-400 uppercase text-sm">
                            <tr>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Supplier</th>
                                <th className="px-6 py-3">Items</th>
                                <th className="px-6 py-3 text-right">Total Amount</th>
                                <th className="px-6 py-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {purchases.map(p => (
                                <tr key={p._id} className="hover:bg-white/5">
                                    <td className="px-6 py-4">{new Date(p.createdAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">{p.supplier?.name}</td>
                                    <td className="px-6 py-4">{p.products.length} Items</td>
                                    <td className="px-6 py-4 text-right">${p.totalAmount.toFixed(2)}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded-lg text-xs">{p.status}</span>
                                    </td>
                                </tr>
                            ))}
                            {purchases.length === 0 && <tr><td colSpan="5" className="text-center p-6">No purchases found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            ) : (
                /* Create View */
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left: Configuration */}
                    <div className="space-y-6">
                        <div className="bg-white/10 p-6 rounded-xl border border-white/10">
                            <h3 className="text-xl font-bold text-white mb-4">1. Select Supplier</h3>
                            <select
                                className="w-full bg-black/40 border border-white/20 p-3 rounded-lg text-white"
                                value={selectedSupplier}
                                onChange={e => setSelectedSupplier(e.target.value)}
                            >
                                <option value="">-- Choose Supplier --</option>
                                {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                            </select>
                        </div>

                        <div className="bg-white/10 p-6 rounded-xl border border-white/10">
                            <h3 className="text-xl font-bold text-white mb-4">2. Add Products</h3>
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                                <input
                                    className="w-full bg-black/40 border border-white/20 pl-10 p-3 rounded-lg text-white"
                                    placeholder="Search Product to Add..."
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                            {searchTerm && (
                                <div className="max-h-60 overflow-y-auto space-y-2">
                                    {filteredProducts.map(p => (
                                        <div key={p._id} onClick={() => addToCart(p)} className="flex justify-between items-center p-2 bg-white/5 hover:bg-white/10 cursor-pointer rounded-lg">
                                            <span className="text-white">{p.name} ({p.sku})</span>
                                            <Plus className="w-4 h-4 text-purple-400" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Cart Summary */}
                    <div className="bg-white/10 p-6 rounded-xl border border-white/10 h-fit">
                        <h3 className="text-xl font-bold text-white mb-4">Purchase Order Summary</h3>
                        {purchaseCart.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No items added yet.</p>
                        ) : (
                            <div className="space-y-4">
                                {purchaseCart.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center bg-white/5 p-3 rounded-lg">
                                        <div>
                                            <p className="text-white font-medium">{item.product.name}</p>
                                            <p className="text-sm text-gray-400">{item.quantity} units @ ${item.costPrice}</p>
                                        </div>
                                        <p className="text-white font-bold">${(item.quantity * item.costPrice).toFixed(2)}</p>
                                    </div>
                                ))}
                                <div className="border-t border-white/10 pt-4 mt-4 flex justify-between items-center">
                                    <span className="text-xl text-gray-400">Total</span>
                                    <span className="text-2xl font-bold text-green-400">
                                        ${purchaseCart.reduce((sum, item) => sum + (item.quantity * item.costPrice), 0).toFixed(2)}
                                    </span>
                                </div>
                                <button
                                    onClick={handleCreatePurchase}
                                    className="w-full bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-xl font-bold text-lg mt-4 transition-colors"
                                >
                                    Confirm Purchase & Update Stock
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Purchases;
