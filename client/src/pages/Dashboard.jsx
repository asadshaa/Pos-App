import React, { useState, useEffect } from 'react';
import {
  Menu, X, Plus, Trash2, ShoppingCart, Package,
  LayoutDashboard, DollarSign, Search
} from 'lucide-react';
import api from '../utils/api'; // axios instance

export default function POSDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('pos');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', stock: '', category: '', image: null });
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  const API_BASE = 'http://localhost:5000';

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to load products');
    }
  };

  // ---------------- POS Actions ----------------
  const addToCart = (product) => {
    if (product.stock <= 0) return;
    const existing = cart.find(item => item._id === product._id);
    if (existing) {
      setCart(cart.map(item =>
        item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (id) => setCart(cart.filter(item => item._id !== id));

  const updateQuantity = (id, change) => {
    setCart(cart.map(item => {
      if (item._id === id) {
        const newQty = item.quantity + change;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const completeSale = async () => {
    if (!cart.length) return;
    try {
      setLoading(true);
      await api.post('/sales', { products: cart });
      alert('Sale completed!');
      setCart([]);
      fetchProducts(); // update stock
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Sale failed');
    } finally {
      setLoading(false);
    }
  };

  // ---------------- Product Actions ----------------
  const handleImageChange = (e) => {
    setNewProduct({ ...newProduct, image: e.target.files[0] });
  };

  const addProduct = async () => {
    if (!newProduct.name || !newProduct.price || !newProduct.stock) return;

    try {
      const formData = new FormData();
      formData.append('name', newProduct.name);
      formData.append('category', newProduct.category);
      formData.append('retailPrice', newProduct.price);
      formData.append('stock', newProduct.stock);
      formData.append('minStock', newProduct.minStock || 5);
      if (newProduct.image) formData.append('image', newProduct.image);

      const res = await api.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setProducts([...products, res.data]);
      setNewProduct({ name: '', price: '', stock: '', category: '', image: null });
    } catch (err) {
      console.error('Failed to add product', err);
    }
  };

  const deleteProduct = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter(p => p._id !== id));
    } catch (err) {
      console.error('Failed to delete product', err);
    }
  };

  // ---------------- Computed Values ----------------
  const cartTotal = cart.reduce((sum, item) => sum + item.retailPrice * item.quantity, 0);
  const cartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // ---------------- Render ----------------
  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white overflow-hidden">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-black/40 backdrop-blur-xl transition-all duration-300 border-r border-purple-500/20 flex flex-col`}>
        <div className="p-4 flex items-center justify-between border-b border-purple-500/20">
          {sidebarOpen && <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">POS Pro</h1>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-purple-500/20 rounded-lg transition-colors">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setActiveTab('pos')} className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${activeTab === 'pos' ? 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg shadow-purple-500/50' : 'hover:bg-purple-500/10'}`}>
            <ShoppingCart size={20} />
            {sidebarOpen && <span>Point of Sale</span>}
          </button>
          <button onClick={() => setActiveTab('products')} className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${activeTab === 'products' ? 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg shadow-purple-500/50' : 'hover:bg-purple-500/10'}`}>
            <Package size={20} />
            {sidebarOpen && <span>Products</span>}
          </button>
          <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${activeTab === 'dashboard' ? 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg shadow-purple-500/50' : 'hover:bg-purple-500/10'}`}>
            <LayoutDashboard size={20} />
            {sidebarOpen && <span>Dashboard</span>}
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-black/40 backdrop-blur-xl border-b border-purple-500/20 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                {activeTab === 'pos' ? 'Point of Sale' : activeTab === 'products' ? 'Product Management' : 'Dashboard'}
              </h2>
              <p className="text-purple-300 mt-1">Manage your store efficiently</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-purple-500/20 px-4 py-2 rounded-lg border border-purple-500/30">
                <span className="text-purple-300 text-sm">Today's Sales</span>
                <div className="text-2xl font-bold text-white">${cartTotal.toFixed(2)}</div>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6">
          {/* ---------------- POS Tab ---------------- */}
          {activeTab === 'pos' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
              <div className="lg:col-span-2 space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white placeholder-purple-400/50"
                  />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {filteredProducts.map(product => (
                    <button
                      key={product._id}
                      onClick={() => addToCart(product)}
                      className={`bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-xl p-4 hover:border-purple-500 hover:shadow-lg hover:shadow-purple-500/20 transition-all group ${product.stock <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                      disabled={product.stock <= 0}
                    >
                      <div className="w-full aspect-square bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                        {product.image ? (
                          <img src={`${API_BASE}${product.image}`} alt={product.name} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <Package size={32} className="text-purple-400" />
                        )}
                      </div>
                      <h3 className="font-semibold text-white truncate">{product.name}</h3>
                      <p className="text-purple-400 text-sm">{product.category || 'General'}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xl font-bold text-pink-400">${product.retailPrice}</span>
                        <span className="text-xs text-purple-300">Stock: {product.stock}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* ---------------- Cart ---------------- */}
              <div className="bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-xl p-6 flex flex-col">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <ShoppingCart className="text-purple-400" />
                  Cart ({cartItems})
                </h3>
                
                <div className="flex-1 overflow-auto space-y-3 mb-4">
                  {cart.length === 0 ? (
                    <div className="text-center text-purple-400/50 py-12">
                      <ShoppingCart size={48} className="mx-auto mb-2 opacity-50" />
                      <p>Cart is empty</p>
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={item._id} className="bg-purple-500/10 rounded-lg p-3 border border-purple-500/20">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm">{item.name}</h4>
                            <p className="text-purple-400 text-xs">${item.retailPrice} each</p>
                          </div>
                          <button onClick={() => removeFromCart(item._id)} className="text-red-400 hover:text-red-300">
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 bg-black/40 rounded-lg">
                            <button onClick={() => updateQuantity(item._id, -1)} className="px-3 py-1 hover:bg-purple-500/20 rounded-l-lg">-</button>
                            <span className="px-3">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item._id, 1)} className="px-3 py-1 hover:bg-purple-500/20 rounded-r-lg">+</button>
                          </div>
                          <span className="font-bold text-pink-400">${(item.retailPrice * item.quantity).toFixed(2)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-purple-500/30 pt-4 space-y-3">
                  <div className="flex justify-between text-lg">
                    <span className="text-purple-300">Subtotal:</span>
                    <span className="font-bold">${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-300">Tax (10%):</span>
                    <span>${(cartTotal * 0.1).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-2xl font-bold border-t border-purple-500/30 pt-3">
                    <span>Total:</span>
                    <span className="text-pink-400">${(cartTotal * 1.1).toFixed(2)}</span>
                  </div>
                  <button
                    onClick={completeSale}
                    disabled={cart.length === 0 || loading}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 py-4 rounded-lg font-bold text-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Processing...' : 'Complete Sale'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- Products Tab ---------------- */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Plus className="text-purple-400" />
                  Add New Product
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <input
                    type="text"
                    placeholder="Product Name"
                    value={newProduct.name}
                    onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                    className="px-4 py-3 bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white placeholder-purple-400/50"
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={newProduct.category}
                    onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="px-4 py-3 bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white placeholder-purple-400/50"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={newProduct.price}
                    onChange={e => setNewProduct({ ...newProduct, price: e.target.value })}
                    className="px-4 py-3 bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white placeholder-purple-400/50"
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    value={newProduct.stock}
                    onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })}
                    className="px-4 py-3 bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white placeholder-purple-400/50"
                  />
                  <input
                    type="file"
                    onChange={handleImageChange}
                    className="px-4 py-3 bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white placeholder-purple-400/50"
                  />
                </div>
                <button
                  onClick={addProduct}
                  className="mt-4 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-bold hover:shadow-lg hover:shadow-purple-500/50 transition-all"
                >
                  Add Product
                </button>
              </div>

              {/* Product List */}
              <div className="bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-purple-500/20 border-b border-purple-500/30">
                    <tr>
                      <th className="text-left p-4 font-semibold">Image</th>
                      <th className="text-left p-4 font-semibold">Product</th>
                      <th className="text-left p-4 font-semibold">Category</th>
                      <th className="text-left p-4 font-semibold">Price</th>
                      <th className="text-left p-4 font-semibold">Stock</th>
                      <th className="text-left p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product._id} className="border-b border-purple-500/10 hover:bg-purple-500/5 transition-colors">
                        <td className="p-4">
                          {product.image ? (
                            <img src={`${API_BASE}${product.image}`} alt={product.name} className="w-12 h-12 object-cover rounded-lg" />
                          ) : (
                            <Package size={24} className="text-purple-400" />
                          )}
                        </td>
                        <td className="p-4 font-medium">{product.name}</td>
                        <td className="p-4 text-purple-300">{product.category || 'General'}</td>
                        <td className="p-4 text-pink-400 font-bold">${product.retailPrice}</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-sm ${product.stock > 20 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                            {product.stock}
                          </span>
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => deleteProduct(product._id)}
                            className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ---------------- Dashboard Tab ---------------- */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-xl border border-purple-500/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-300">Total Products</span>
                  <Package className="text-purple-400" size={24} />
                </div>
                <div className="text-3xl font-bold">{products.length}</div>
              </div>
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-xl border border-green-500/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-green-300">Total Revenue</span>
                  <DollarSign className="text-green-400" size={24} />
                </div>
                <div className="text-3xl font-bold">${cartTotal.toFixed(2)}</div>
              </div>
              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-xl border border-blue-500/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-blue-300">Total Stock</span>
                  <Package className="text-blue-400" size={24} />
                </div>
                <div className="text-3xl font-bold">{products.reduce((sum, p) => sum + p.stock, 0)}</div>
              </div>
              <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 backdrop-blur-xl border border-orange-500/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-orange-300">Low Stock</span>
                  <Package className="text-orange-400" size={24} />
                </div>
                <div className="text-3xl font-bold">{products.filter(p => p.stock < 20).length}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
