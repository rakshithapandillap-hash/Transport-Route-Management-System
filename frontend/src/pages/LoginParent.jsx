import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaBus, FaLock, FaEnvelope, FaUserFriends } from 'react-icons/fa';

const LoginParent = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password, 'parent');
      navigate('/');
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center items-center px-4 relative overflow-hidden">
      {/* Background Graphic Blobs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-600/10 rounded-full blur-3xl" />

      {/* Login Card */}
      <div className="w-full max-w-md bg-navy-900/60 backdrop-blur-md border border-navy-800/80 p-8 rounded-3xl shadow-2xl relative z-10 animate-fade-in">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-emerald-600/25 mb-4">
            <FaBus />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight text-center">Sri Gouthami Educational Institutions</h2>
          <div className="flex items-center space-x-1.5 mt-2 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-8050">
            <FaUserFriends className="text-[10px] text-emerald-400" />
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
              Parent Portal Login
            </span>
          </div>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs px-4 py-3 rounded-xl mb-6 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email field */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Parent Registered Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                <FaEnvelope />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="parent@school.com"
                className="w-full bg-navy-950/80 border border-navy-800/80 hover:border-navy-700/80 focus:border-emerald-500 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-200 placeholder-slate-600 outline-none transition-all focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                <FaLock />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-navy-950/80 border border-navy-800/80 hover:border-navy-700/80 focus:border-emerald-500 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-200 placeholder-slate-600 outline-none transition-all focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3 rounded-2xl transition-all duration-200 shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30 flex items-center justify-center space-x-2 text-sm mt-8"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Sign In as Parent</span>
            )}
          </button>
        </form>

        {/* Portal Toggle Selector */}
        <div className="text-center mt-6 pt-6 border-t border-navy-800/50">
          <p className="text-xs text-slate-500">
            Are you a school administrator?{' '}
            <Link to="/admin-login" className="text-emerald-400 font-semibold hover:underline">
              Access Admin Console &rarr;
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginParent;
