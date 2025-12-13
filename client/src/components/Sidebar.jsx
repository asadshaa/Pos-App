import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, ShoppingCart, Package, LogOut, ChartBar, FileText, DollarSign, Truck, Users, RotateCcw } from 'lucide-react';
import NotificationCenter from './NotificationCenter';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['admin'] },
    { name: 'POS / Cashier', path: '/pos', icon: ShoppingCart, roles: ['admin', 'cashier'] },
    { name: 'Inventory', path: '/inventory', icon: Package, roles: ['admin'] },
    { name: 'Sales History', path: '/sales', icon: ChartBar, roles: ['admin'] },
    { name: 'Accounting', path: '/accounting', icon: DollarSign, roles: ['admin'] },
    { name: 'Purchases', path: '/purchases', icon: ShoppingCart, roles: ['admin'] },
    { name: 'Suppliers', path: '/suppliers', icon: Truck, roles: ['admin'] },
    { name: 'Customers', path: '/customers', icon: Users, roles: ['admin'] },
    { name: 'Returns', path: '/returns', icon: RotateCcw, roles: ['admin'] },
    { name: 'Reports', path: '/reports', icon: FileText, roles: ['admin'] },
  ];

  const filteredLinks = links.filter(link => link.roles.includes(user?.role));

  return (
    <div className="h-screen w-64 bg-slate-900 border-r border-white/10 flex flex-col fixed left-0 top-0">
      <div className="p-6 border-b border-white/10">
        <div className="flex justify-between items-center mb-1">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
            Nexus POS
          </h1>
          <NotificationCenter />
        </div>
        <p className="text-xs text-slate-500 uppercase tracking-wider">{user?.role} Portal</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {filteredLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${isActive(link.path)
              ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30 shadow-glow'
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
          >
            <link.icon size={20} className={isActive(link.path) ? 'text-purple-400' : 'text-slate-500 group-hover:text-white transition-colors'} />
            <span className="font-medium">{link.name}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-300"
        >
          <LogOut size={20} />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );
}
