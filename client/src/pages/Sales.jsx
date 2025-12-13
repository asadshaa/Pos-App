import { useEffect, useState } from 'react';
import api from '../utils/api';
import { Download, Calendar } from 'lucide-react';

export default function Sales() {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSales();
    }, []);

    const fetchSales = async () => {
        try {
            const { data } = await api.get('/sales');
            setSales(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const exportCSV = () => {
        const headers = ['Sale ID', 'Date', 'Cashier', 'Total', 'Payment Method'];
        const rows = sales.map(s => [
            s._id,
            new Date(s.createdAt).toLocaleDateString(),
            s.cashier?.name || 'Unknown',
            s.total.toFixed(2),
            'Cash' // Assuming cash for now as payment method wasn't detailed
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sales-report-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Sales History</h1>
                <button onClick={exportCSV} className="btn-secondary flex items-center gap-2">
                    <Download size={18} />
                    Export CSV
                </button>
            </div>

            <div className="glass-dark rounded-xl border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/10">
                                <th className="p-4 font-semibold text-slate-300">Date/Time</th>
                                <th className="p-4 font-semibold text-slate-300">Transaction ID</th>
                                <th className="p-4 font-semibold text-slate-300">Cashier</th>
                                <th className="p-4 font-semibold text-slate-300">Items</th>
                                <th className="p-4 font-semibold text-slate-300 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-400">Loading sales...</td></tr>
                            ) : sales.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-400">No sales recorded yet.</td></tr>
                            ) : (
                                sales.map((sale) => (
                                    <tr key={sale._id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4 text-slate-400 text-sm">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={14} />
                                                {new Date(sale.createdAt).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="p-4 font-mono text-xs text-slate-500">{sale._id}</td>
                                        <td className="p-4 text-sm font-medium">{sale.cashier?.name}</td>
                                        <td className="p-4 text-sm text-slate-400">
                                            {sale.products.length} items
                                        </td>
                                        <td className="p-4 text-right font-bold text-green-400">
                                            ${sale.total.toFixed(2)}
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
