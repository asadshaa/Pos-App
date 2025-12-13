import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, Loader2, Package } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function POS() {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [discount, setDiscount] = useState(0);

    // Customer State
    const [customers, setCustomers] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    useEffect(() => {
        fetchProducts();
        fetchCustomers();
    }, []);

    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/products');
            setProducts(data);
        } catch (err) {
            toast.error('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        try {
            const { data } = await api.get('/customers');
            setCustomers(data);
        } catch (error) { console.error('Failed to load customers'); }
    };

    const addToCart = (product) => {
        if (product.stock <= 0) return toast.error('Out of stock');

        setCart(prev => {
            const existing = prev.find(item => item.product._id === product._id);
            if (existing) {
                if (existing.quantity >= product.stock) {
                    toast.error('Stock limit reached');
                    return prev;
                }
                return prev.map(item =>
                    item.product._id === product._id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { product, quantity: 1 }];
        });
    };

    const updateQuantity = (id, delta) => {
        setCart(prev => prev.map(item => {
            if (item.product._id === id) {
                const newQty = item.quantity + delta;
                if (newQty > item.product.stock) {
                    toast.error('Stock limit reached');
                    return item;
                }
                if (newQty < 1) return item;
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const removeFromCart = (id) => {
        setCart(prev => prev.filter(item => item.product._id !== id));
    };

    // Calculations
    const subtotal = cart.reduce((acc, item) => acc + (item.product.retailPrice * item.quantity), 0);
    const discountedBase = Math.max(0, subtotal - discount);
    const tax = discountedBase * 0.10;
    const total = discountedBase + tax;

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        setProcessing(true);

        try {
            const saleData = {
                products: cart.map(item => ({
                    product: item.product._id,
                    quantity: item.quantity,
                    price: item.product.retailPrice,
                    cost: item.product.wholesalePrice || 0
                })),
                subtotal,
                discount,
                tax,
                total,
                profit: discountedBase - cart.reduce((acc, item) => acc + ((item.product.wholesalePrice || 0) * item.quantity), 0),
                customer: selectedCustomer?._id
            };

            await api.post('/sales', saleData);
            toast.success('Sale completed successfully!');
            setCart([]);
            setDiscount(0);
            setSelectedCustomer(null);
            fetchProducts();
            fetchCustomers();
        } catch (err) {
            toast.error('Checkout failed');
            console.error(err);
        } finally {
            setProcessing(false);
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex h-[calc(100vh-4rem)] gap-6 animate-fade-in pb-4">
            {/* LEFT: Product Grid */}
            <div className="flex-1 flex flex-col gap-6 w-2/3">
                <div className="glass-dark p-4 rounded-xl border border-white/10 flex items-center gap-3">
                    <Search className="text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search products..."
                        className="bg-transparent border-none focus:outline-none text-white w-full"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        autoFocus
                    />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto pr-2 pb-20">
                    {filteredProducts.map(product => (
                        <div
                            key={product._id}
                            onClick={() => addToCart(product)}
                            className="glass-dark p-4 rounded-xl border border-white/10 cursor-pointer hover:border-purple-500/50 hover:bg-white/5 transition-all group relative overflow-hidden"
                        >
                            <div className="h-32 mb-4 rounded-lg bg-black/20 overflow-hidden flex items-center justify-center">
                                {product.image ? (
                                    <img src={`http://localhost:5000${product.image}`} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                ) : (
                                    <Package className="text-slate-600" size={40} />
                                )}
                            </div>

                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-semibold text-sm truncate w-24 sm:w-32">{product.name}</h3>
                                    <p className="text-xs text-slate-400 mt-1">Stock: {product.stock}</p>
                                </div>
                                <span className="font-bold text-green-400">${product.retailPrice}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* RIGHT: Cart Sidebar */}
            <div className="w-96 glass-dark rounded-2xl border border-white/10 flex flex-col overflow-hidden">
                <div className="p-6 border-b border-white/10 bg-white/5">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <ShoppingCart size={24} className="text-purple-400" />
                        Current Sale
                    </h2>
                </div>

                {/* Customer Select */}
                <div className="p-4 border-b border-white/10">
                    <select
                        className="w-full bg-black/40 border border-white/20 p-2 rounded-lg text-white text-sm"
                        value={selectedCustomer?._id || ''}
                        onChange={(e) => {
                            const cust = customers.find(c => c._id === e.target.value);
                            setSelectedCustomer(cust || null);
                        }}
                    >
                        <option value="">-- Guest Customer --</option>
                        {customers.map(c => (
                            <option key={c._id} value={c._id}>{c.name} ({c.loyaltyPoints} pts)</option>
                        ))}
                    </select>
                    {selectedCustomer && (
                        <div className="text-xs text-purple-400 mt-1 flex justify-between">
                            <span>Points: {selectedCustomer.loyaltyPoints}</span>
                            <span>Phone: {selectedCustomer.phone}</span>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {cart.length === 0 ? (
                        <div className="text-center text-slate-500 mt-20">
                            <ShoppingCart size={48} className="mx-auto mb-4 opacity-50" />
                            <p>Cart is empty</p>
                            <p className="text-xs mt-2">Scan or click products to add</p>
                        </div>
                    ) : (
                        cart.map(item => (
                            <div key={item.product._id} className="bg-black/20 p-3 rounded-xl flex items-center gap-3 border border-white/5">
                                <div className="w-12 h-12 rounded-lg bg-white/5 flex-shrink-0">
                                    {item.product.image && <img src={`http://localhost:5000${item.product.image}`} className="w-full h-full object-cover rounded-lg" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-sm truncate">{item.product.name}</h4>
                                    <p className="text-xs text-slate-400">${item.product.retailPrice} x {item.quantity}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => updateQuantity(item.product._id, -1)} className="p-1 hover:bg-white/10 rounded"><Minus size={14} /></button>
                                    <span className="text-sm w-4 text-center">{item.quantity}</span>
                                    <button onClick={() => updateQuantity(item.product._id, 1)} className="p-1 hover:bg-white/10 rounded"><Plus size={14} /></button>
                                </div>
                                <button onClick={() => removeFromCart(item.product._id)} className="text-slate-500 hover:text-red-400 ml-1"><Trash2 size={16} /></button>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-6 bg-black/20 border-t border-white/10 space-y-3">
                    <div className="flex justify-between text-sm text-slate-400">
                        <span>Subtotal</span>
                        <span>${subtotal.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center text-sm text-slate-400">
                        <span>Discount ($)</span>
                        <input
                            type="number"
                            min="0"
                            className="bg-white/5 border border-white/10 rounded w-20 px-2 py-1 text-right text-white focus:border-purple-500 outline-none"
                            value={discount}
                            onChange={(e) => setDiscount(Number(e.target.value))}
                        />
                    </div>

                    <div className="flex justify-between text-sm text-slate-400">
                        <span>Tax (10%)</span>
                        <span>${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold text-white pt-2 border-t border-white/10">
                        <span>Total</span>
                        <span>${total.toFixed(2)}</span>
                    </div>

                    <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0 || processing}
                        className="btn-primary w-full flex items-center justify-center gap-2 py-4 mt-4"
                    >
                        {processing ? <Loader2 className="animate-spin" size={20} /> : (
                            <>
                                <span>Complete Sale</span>
                                <CreditCard size={20} />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
