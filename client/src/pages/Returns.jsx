import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { RotateCcw, Search, ArrowRight, CheckCircle } from 'lucide-react';

export default function Returns() {
    const [sales, setSales] = useState([]); // Or search result
    const [searchId, setSearchId] = useState('');
    const [selectedSale, setSelectedSale] = useState(null);
    const [returnCart, setReturnCart] = useState([]);

    // View History
    const [returnsHistory, setReturnsHistory] = useState([]);
    const [view, setView] = useState('new'); // 'new' or 'history'

    useEffect(() => {
        if (view === 'history') fetchHistory();
    }, [view]);

    const fetchHistory = async () => {
        try {
            const { data } = await api.get('/returns');
            setReturnsHistory(data);
        } catch (error) { console.error(error); }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        try {
            // Fetch all sales for now, in real app use search endpoint
            const { data } = await api.get('/sales');
            const found = data.find(s => s._id === searchId);
            if (found) {
                setSelectedSale(found);
                setReturnCart([]);
            } else {
                toast.error('Sale not found');
            }
        } catch (error) {
            toast.error('Search failed');
        }
    };

    const toggleReturnItem = (saleItem) => {
        const exists = returnCart.find(r => r.product === saleItem.product._id);
        if (exists) {
            setReturnCart(returnCart.filter(r => r.product !== saleItem.product._id));
        } else {
            // Default to returning 1 unit, or max bought
            setReturnCart([...returnCart, {
                product: saleItem.product._id,
                quantity: saleItem.quantity // Default full quantity for simplicity
            }]);
        }
    };

    const processReturn = async () => {
        try {
            await api.post('/returns', {
                saleId: selectedSale._id,
                products: returnCart,
                reason: 'Customer Return'
            });
            toast.success('Return Processed & Inventory Restocked');
            setSelectedSale(null);
            setReturnCart([]);
            setSearchId('');
        } catch (error) {
            toast.error('Return failed');
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <RotateCcw className="w-8 h-8 text-red-400" /> Returns & Refunds
                </h1>
                <div className="flex gap-2">
                    <button onClick={() => setView('new')} className={`px-4 py-2 rounded-lg ${view === 'new' ? 'bg-purple-600' : 'bg-white/10'}`}>Process Return</button>
                    <button onClick={() => setView('history')} className={`px-4 py-2 rounded-lg ${view === 'history' ? 'bg-purple-600' : 'bg-white/10'}`}>History</button>
                </div>
            </div>

            {view === 'new' ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Search Section */}
                    <div className="space-y-6">
                        <div className="glass-dark p-6 rounded-xl border border-white/10">
                            <h3 className="text-xl font-bold mb-4">1. Find Original Sale</h3>
                            <form onSubmit={handleSearch} className="flex gap-2">
                                <input
                                    className="flex-1 bg-black/40 border border-white/20 p-3 rounded-lg text-white"
                                    placeholder="Enter Sale ID..."
                                    value={searchId}
                                    onChange={e => setSearchId(e.target.value)}
                                />
                                <button type="submit" className="bg-purple-600 p-3 rounded-lg"><Search /></button>
                            </form>
                        </div>

                        {selectedSale && (
                            <div className="glass-dark p-6 rounded-xl border border-white/10 animate-fade-in">
                                <h3 className="text-xl font-bold mb-4">2. Select Items to Return</h3>
                                <p className="text-sm text-slate-400 mb-4">Sale Date: {new Date(selectedSale.createdAt).toLocaleString()}</p>
                                <div className="space-y-2">
                                    {selectedSale.products.map(item => (
                                        <div
                                            key={item._id}
                                            onClick={() => toggleReturnItem(item)}
                                            className={`p-3 rounded-lg border cursor-pointer flex justify-between items-center ${returnCart.find(r => r.product === item.product._id)
                                                    ? 'bg-red-500/20 border-red-500'
                                                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                                                }`}
                                        >
                                            <div>
                                                <p className="font-bold">{item.product.name}</p>
                                                <p className="text-sm text-slate-400">Qty: {item.quantity}</p>
                                            </div>
                                            {returnCart.find(r => r.product === item.product._id) && <CheckCircle className="text-red-400" />}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Summary Section */}
                    {selectedSale && (
                        <div className="glass-dark p-6 rounded-xl border border-white/10 h-fit">
                            <h3 className="text-xl font-bold mb-4">Refund Summary</h3>
                            <div className="space-y-4 mb-6">
                                {returnCart.map((r, idx) => (
                                    <div key={idx} className="flex justify-between text-slate-300">
                                        <span>Item {idx + 1} (Qty: {r.quantity})</span>
                                        <span className="text-red-400">Restock</span>
                                    </div>
                                ))}
                                {returnCart.length === 0 && <p className="text-slate-500 italic">No items selected.</p>}
                            </div>
                            <button
                                onClick={processReturn}
                                disabled={returnCart.length === 0}
                                className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-4 rounded-xl font-bold flex items-center justify-center gap-2"
                            >
                                <RotateCcw /> Confirm Refund
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                /* History View */
                <div className="glass-dark rounded-xl overflow-hidden border border-white/10">
                    <table className="w-full text-left text-slate-300">
                        <thead className="bg-white/5 upppercase text-sm">
                            <tr>
                                <th className="p-4">Date</th>
                                <th className="p-4">Original Sale</th>
                                <th className="p-4">Items Returned</th>
                                <th className="p-4">Refund Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {returnsHistory.map(ret => (
                                <tr key={ret._id} className="hover:bg-white/5">
                                    <td className="p-4">{new Date(ret.createdAt).toLocaleDateString()}</td>
                                    <td className="p-4 font-mono text-sm">{ret.originalSale?._id || 'N/A'}</td>
                                    <td className="p-4">{ret.products.length} Items</td>
                                    <td className="p-4 font-bold text-red-400">${ret.refundAmount.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
