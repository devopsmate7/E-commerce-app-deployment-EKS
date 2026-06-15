import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Sparkles, Zap } from 'lucide-react';
import PremiumBackground from '../components/PremiumBackground';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const result = await login(formData.email, formData.password);
    setLoading(false);

    if (result.success) {
      navigate('/courses');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-b from-black via-gray-900 to-black">
      {/* Premium Background */}
      <PremiumBackground variant="default" />
      
      <div className="relative max-w-md w-full mx-4 z-10">
        {/* Card with premium shadow */}
        <div className="relative group">
          <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-[2rem] border border-gray-800 p-10 shadow-2xl shadow-black/50">
            {/* Header */}
            <div className="text-center mb-10">
              <div className="relative inline-flex items-center justify-center mb-6">
                {/* Icon */}
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-900/50 flex items-center justify-center">
                  <Sparkles className="h-7 w-7 text-white" strokeWidth={2.5} />
                </div>
              </div>
              
              <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent mb-3 tracking-tight">
                Welcome Back
              </h2>
              <p className="text-gray-400 text-lg">
                Login to learn, share and grow
              </p>
            </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="group">
              <label className="block text-sm font-bold text-gray-300 mb-2.5 ml-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 group-focus-within:text-gray-400 transition-colors">
                  <Mail className="h-5 w-5" strokeWidth={2.5} />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full pl-12 pr-4 py-4 bg-gray-800/50 border border-gray-700 rounded-xl focus:ring-4 focus:ring-gray-700/50 focus:border-gray-600 outline-none transition-all duration-200 text-gray-100 placeholder-gray-500 hover:border-gray-600 shadow-sm"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Password */}
            <div className="group">
              <label className="block text-sm font-bold text-gray-300 mb-2.5 ml-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 group-focus-within:text-gray-400 transition-colors">
                  <Lock className="h-5 w-5" strokeWidth={2.5} />
                </div>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full pl-12 pr-4 py-4 bg-gray-800/50 border border-gray-700 rounded-xl focus:ring-4 focus:ring-gray-700/50 focus:border-gray-600 outline-none transition-all duration-200 text-gray-100 placeholder-gray-500 hover:border-gray-600 shadow-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-white py-4 rounded-xl font-bold text-lg shadow-xl shadow-emerald-900/30 hover:shadow-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] mt-8 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Logging in...
                  </>
                ) : (
                  <>
                    Login
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-8 p-5 bg-gray-800/50 rounded-xl border border-gray-700 shadow-sm">
            <p className="text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
              <Zap className="h-4 w-4 text-gray-500" />
              Demo Credentials
            </p>
            <p className="text-sm text-gray-400 font-mono">admin@courseapp.com / admin123</p>
          </div>

          {/* Footer link */}
          <div className="mt-8 text-center">
            <p className="text-gray-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-emerald-400 hover:text-teal-400 transition-colors">
                Sign up here →
              </Link>
            </p>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
