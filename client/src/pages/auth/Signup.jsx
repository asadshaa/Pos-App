import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserPlus, Loader2 } from 'lucide-react';

export default function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'cashier' // default
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const res = await register(formData);
    setIsSubmitting(false);
    if (res.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-900 to-black p-4">
      <div className="glass-dark p-8 rounded-2xl w-full max-w-md relative overflow-hidden border border-white/10 shadow-glow">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600/20 rounded-xl flex items-center justify-center mx-auto mb-4 border border-blue-500/30 text-blue-400">
            <UserPlus size={32} />
          </div>
          <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-200">
            Create Account
          </h2>
          <p className="text-slate-400 mt-2 text-sm">Join the team as an Admin or Cashier</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Full Name</label>
            <input
              type="text"
              name="name"
              required
              className="input-primary focus:border-blue-500 focus:ring-blue-500/20"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
            <input
              type="email"
              name="email"
              required
              className="input-primary focus:border-blue-500 focus:ring-blue-500/20"
              placeholder="john@example.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Password</label>
            <input
              type="password"
              name="password"
              required
              className="input-primary focus:border-blue-500 focus:ring-blue-500/20"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Role</label>
            <select
              name="role"
              className="input-primary focus:border-blue-500 focus:ring-blue-500/20 appearance-none cursor-pointer"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="cashier" className="bg-slate-900 text-white">Cashier</option>
              <option value="admin" className="bg-slate-900 text-white">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary bg-gradient-to-r from-blue-600 to-cyan-500 hover:shadow-blue-500/50 flex items-center justify-center gap-2 mt-2"
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-400 text-sm">
          Already have an account?{' '}
          <Link to="/auth/login" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
