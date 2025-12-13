import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { DollarSign, TrendingDown, TrendingUp, Plus } from 'lucide-react';

const Accounting = () => {
    const [stats, setStats] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [cashbookData, setCashbookData] = useState([]);
    const [view, setView] = useState('expenses'); // 'expenses' or 'cashbook'
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newExpense, setNewExpense] = useState({ description: '', amount: '', category: 'Rent', status: 'paid' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, expensesRes, salesRes] = await Promise.all([
                api.get('/expenses/stats'),
                api.get('/expenses'),
                api.get('/sales')
            ]);
            setStats(statsRes.data);
            setExpenses(expensesRes.data);

            // Prepare Cashbook (Merge Sales and Expenses)
            const sales = salesRes.data.map(s => ({ ...s, type: 'income', date: s.createdAt, amount: s.total, description: 'Product Sale' }));
            const exps = expensesRes.data.map(e => ({ ...e, type: 'expense' }));

            const combined = [...sales, ...exps].sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));
            setCashbookData(combined);

        } catch (error) {
            console.error(error);
            toast.error('Failed to load accounting data');
        } finally {
            setLoading(false);
        }
    };

    const handleAddExpense = async (e) => {
        e.preventDefault();
        try {
            await api.post('/expenses', newExpense);
            toast.success('Expense Added');
            setShowAddModal(false);
            fetchData(); // Refresh data
            setNewExpense({ description: '', amount: '', category: 'Rent', status: 'paid' });
        } catch (error) {
            toast.error('Failed to add expense');
        }
    };

    if (loading) return <div className="text-white p-6">Loading Financials...</div>;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-white">Accounting & Ledger</h1>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Record Expense
                </button>
            </div>

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white/5 border border-white/10 p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-gray-400">Total Revenue</h3>
                        <DollarSign className="text-green-400 w-5 h-5" />
                    </div>
                    <p className="text-2xl font-bold text-white">${stats?.totalRevenue.toFixed(2)}</p>
                </div>
                <div className="bg-white/5 border border-white/10 p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-gray-400">Total Expenses</h3>
                        <TrendingDown className="text-red-400 w-5 h-5" />
                    </div>
                    <p className="text-2xl font-bold text-white">${stats?.totalExpenses.toFixed(2)}</p>
                </div>
                <div className="bg-white/5 border border-white/10 p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-gray-400">Net Profit</h3>
                        <TrendingUp className="text-purple-400 w-5 h-5" />
                    </div>
                    <p className={`text-2xl font-bold ${stats?.netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        ${stats?.netProfit.toFixed(2)}
                    </p>
                </div>
                <div className="bg-white/5 border border-white/10 p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-gray-400">Unpaid Expenses</h3>
                        <DollarSign className="text-yellow-400 w-5 h-5" />
                    </div>
                    <p className="text-2xl font-bold text-white">${stats?.unpaidExpenses.toFixed(2)}</p>
                </div>
            </div>

            {/* Cashbook / Ledger Toggle */}
            <div className="flex gap-4 mb-6">
                <button
                    onClick={() => setView('expenses')}
                    className={`px-4 py-2 rounded-lg transition-colors ${view === 'expenses' ? 'bg-purple-600 text-white' : 'bg-white/5 text-gray-400'}`}
                >
                    Expense Ledger
                </button>
                <button
                    onClick={() => setView('cashbook')}
                    className={`px-4 py-2 rounded-lg transition-colors ${view === 'cashbook' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400'}`}
                >
                    Cashbook (Start of Day Balance)
                </button>
            </div>

            {/* Ledger Table */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/10 overflow-hidden">
                <div className="p-6 border-b border-white/10">
                    <h2 className="text-xl font-bold text-white">{view === 'cashbook' ? 'Daily Cashbook' : 'Expense Ledger'}</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-gray-300">
                        <thead className="bg-black/20 text-gray-400 uppercase text-sm">
                            <tr>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Description</th>
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {(view === 'cashbook' ? cashbookData : expenses).map((item, idx) => (
                                <tr key={item._id || idx} className="hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4">{new Date(item.date || item.createdAt).toLocaleDateString()} {new Date(item.date || item.createdAt).toLocaleTimeString()}</td>
                                    <td className="px-6 py-4">{item.description || `Sale #${item._id.slice(-6).toUpperCase()}`}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-lg text-xs ${item.type === 'income' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                            {item.type === 'income' ? 'Income' : item.category || 'Expense'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-lg text-xs capitalize ${(item.status === 'paid' || item.type === 'income') ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                                            }`}>
                                            {item.status || 'Completed'}
                                        </span>
                                    </td>
                                    <td className={`px-6 py-4 text-right font-medium ${item.type === 'income' ? 'text-green-400' : 'text-white'}`}>
                                        {item.type === 'income' ? '+' : '-'}${item.amount ? item.amount.toFixed(2) : item.total?.toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                            {(view === 'cashbook' ? cashbookData : expenses).length === 0 && (
                                <tr><td colSpan="5" className="text-center py-8 text-gray-500">No records found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Expense Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-gray-900 border border-white/10 p-8 rounded-2xl w-full max-w-md">
                        <h2 className="text-2xl font-bold text-white mb-6">Record Expense</h2>
                        <form onSubmit={handleAddExpense} className="space-y-4">
                            <div>
                                <label className="label-text">Description</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-purple-500"
                                    value={newExpense.description}
                                    onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="label-text">Amount ($)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-purple-500"
                                    value={newExpense.amount}
                                    onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label-text">Category</label>
                                    <select
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-purple-500 [&>option]:bg-gray-900"
                                        value={newExpense.category}
                                        onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                                    >
                                        {['Rent', 'Utilities', 'Salaries', 'Inventory', 'Maintenance', 'Marketing', 'Other'].map(c => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="label-text">Status</label>
                                    <select
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-purple-500 [&>option]:bg-gray-900"
                                        value={newExpense.status}
                                        onChange={(e) => setNewExpense({ ...newExpense, status: e.target.value })}
                                    >
                                        <option value="paid">Paid</option>
                                        <option value="pending">Pending</option>
                                        <option value="unpaid">Unpaid</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 bg-white/5 hover:bg-white/10 text-white p-3 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-xl transition-colors font-medium"
                                >
                                    Save Expense
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Accounting;
