import { useState } from 'react';
import api from '../utils/api';
import { generatePDF } from '../utils/pdfGenerator';
import { FileText, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const Reports = () => {
    const [loading, setLoading] = useState(false);



    const handleDownloadDailySales = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/sales');
            // Filter for today
            const today = new Date().toLocaleDateString();
            const dailySales = data.filter(s => new Date(s.createdAt).toLocaleDateString() === today);

            const tableData = dailySales.map(sale => [
                new Date(sale.createdAt).toLocaleTimeString(),
                sale._id.slice(-6).toUpperCase(),
                sale.cashier?.name || 'Unknown',
                sale.products?.length || 0,
                `$${sale.total.toFixed(2)}`
            ]);
            generatePDF(`Daily Sales Report - ${today}`, ['Time', 'ID', 'Cashier', 'Items', 'Total'], tableData, 'daily_sales_report.pdf');
            toast.success('Daily Sales Report Downloaded');
        } catch (error) {
            console.error(error);
            toast.error('Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadMonthlySales = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/sales');
            // Filter for current month
            const currentMonth = new Date().getMonth();
            const currentYear = new Date().getFullYear();

            const monthlySales = data.filter(s => {
                const d = new Date(s.createdAt);
                return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            });

            const tableData = monthlySales.map(sale => [
                new Date(sale.createdAt).toLocaleDateString(),
                sale._id.slice(-6).toUpperCase(),
                sale.cashier?.name || 'Unknown',
                sale.products?.length || 0,
                `$${sale.total.toFixed(2)}`
            ]);
            generatePDF(`Monthly Sales Report - ${new Date().toLocaleString('default', { month: 'long' })}`, ['Date', 'ID', 'Cashier', 'Items', 'Total'], tableData, 'monthly_sales_report.pdf');
            toast.success('Monthly Sales Report Downloaded');
        } catch (error) {
            console.error(error);
            toast.error('Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadInventory = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/products');
            const tableData = data.map(p => [
                p.name,
                p.sku,
                `$${p.retailPrice}`,
                p.stock,
                `$${(p.stock * p.retailPrice).toFixed(2)}`
            ]);
            generatePDF('Inventory Valuation Report', ['Product', 'SKU', 'Price', 'Stock', 'Value'], tableData, 'inventory_report.pdf');
            toast.success('Inventory Report Downloaded');
        } catch (error) {
            console.error(error);
            toast.error('Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadExpenses = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/expenses');
            const tableData = data.map(e => [
                new Date(e.date).toLocaleDateString(),
                e.description,
                e.category,
                e.status,
                `$${e.amount.toFixed(2)}`
            ]);
            generatePDF('Expense Report', ['Date', 'Description', 'Category', 'Status', 'Amount'], tableData, 'expense_report.pdf');
            toast.success('Expense Report Downloaded');
        } catch (error) {
            console.error(error);
            toast.error('Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadTax = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/sales');
            const tableData = data.map(sale => {
                const total = sale.total;
                const gst = total * 0.18; // Assuming 18% GST included or extra, let's say derived
                const net = total - gst;
                return [
                    new Date(sale.createdAt).toLocaleDateString(),
                    sale._id.slice(-6).toUpperCase(),
                    `$${net.toFixed(2)}`,
                    `$${gst.toFixed(2)}`,
                    `$${total.toFixed(2)}`
                ];
            });
            generatePDF('GST Tax Report (18%)', ['Date', 'Invoice', 'Net Amount', 'GST (18%)', 'Total Collected'], tableData, 'tax_report.pdf');
            toast.success('Tax Report Downloaded');
        } catch (error) {
            console.error(error);
            toast.error('Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-white mb-8">Reports & Analytics</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Sales Report Card */}
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 p-6 rounded-2xl flex flex-col items-center text-center">
                    <div className="bg-purple-500/20 p-4 rounded-full mb-4">
                        <FileText className="w-8 h-8 text-purple-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Sales Report</h3>
                    <p className="text-gray-400 mb-6">Detailed log of all sales transactions.</p>
                    <div className="flex gap-2 w-full justify-center">
                        <button
                            onClick={handleDownloadDailySales}
                            disabled={loading}
                            className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg transition-colors text-sm"
                        >
                            <Download className="w-4 h-4" /> Daily
                        </button>
                        <button
                            onClick={handleDownloadMonthlySales}
                            disabled={loading}
                            className="flex items-center gap-1 bg-fuchsia-600 hover:bg-fuchsia-700 text-white px-3 py-2 rounded-lg transition-colors text-sm"
                        >
                            <Download className="w-4 h-4" /> Monthly
                        </button>
                    </div>
                </div>

                {/* Inventory Report Card */}
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 p-6 rounded-2xl flex flex-col items-center text-center">
                    <div className="bg-blue-500/20 p-4 rounded-full mb-4">
                        <FileText className="w-8 h-8 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Inventory Report</h3>
                    <p className="text-gray-400 mb-6">Current stock levels and valuation.</p>
                    <button
                        onClick={handleDownloadInventory}
                        disabled={loading}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        <Download className="w-4 h-4" /> Download PDF
                    </button>
                </div>

                {/* Expense Report Card */}
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 p-6 rounded-2xl flex flex-col items-center text-center">
                    <div className="bg-red-500/20 p-4 rounded-full mb-4">
                        <FileText className="w-8 h-8 text-red-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Expense Report</h3>
                    <p className="text-gray-400 mb-6">Track spending and operational costs.</p>
                    <button
                        onClick={handleDownloadExpenses}
                        disabled={loading}
                        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        <Download className="w-4 h-4" /> Download PDF
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Reports;
