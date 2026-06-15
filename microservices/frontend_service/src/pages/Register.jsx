import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import PremiumBackground from '../components/PremiumBackground';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: ''
  });
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.full_name.trim()) {
      toast.error('Please enter your full name');
      return;
    }

    if (!formData.email.trim()) {
      toast.error('Please enter your email');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const result = await register(formData.email, formData.password, formData.full_name);
    setLoading(false);

    if (result.success) {
      setRegistered(true);
      toast.success('Account created successfully!');
    }
  };

  // Show success screen after registration
  if (registered) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-b from-black via-gray-900 to-black py-12">
        <PremiumBackground variant="default" />
        
        <div className="relative max-w-md w-full mx-4 animate-fade-in z-10">
          <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-black/50 border border-gray-800 p-10 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 shadow-xl shadow-emerald-900/50 mb-6">
              <CheckCircle className="h-10 w-10 text-white" strokeWidth={2.5} />
            </div>
            
            <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent mb-4">
              Welcome to SkillHub!
            </h2>
            
            <p className="text-gray-300 text-lg mb-2">
              Your account has been created successfully.
            </p>
            <p className="text-gray-500 mb-8">
              Please login with your credentials to get started.
            </p>
            
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-white py-4 rounded-xl font-bold text-lg shadow-xl shadow-emerald-900/30 hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]"
            >
              <span>Go to Login</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-b from-black via-gray-900 to-black py-12">
      {/* Premium Background */}
      <PremiumBackground variant="default" />
      
      <div className="relative max-w-md w-full mx-4 animate-fade-in z-10">
        {/* Card with premium shadow */}
        <div className="relative group">
          <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-black/50 border border-gray-800 p-10">
          
          <div className="relative">
            {/* Header */}
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-xl shadow-emerald-900/50 mb-6">
                <User className="h-7 w-7 text-white" strokeWidth={2.5} />
              </div>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent mb-3 tracking-tight">
                Create Account
              </h2>
              <p className="text-gray-400 text-lg">Join SkillHub - Learn, Share, Grow</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name */}
              <div className="group">
                <label className="block text-sm font-bold text-gray-300 mb-2.5 ml-1">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 group-focus-within:text-gray-400 transition-colors">
                    <User className="h-5 w-5" strokeWidth={2.5} />
                  </div>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-gray-800/50 border border-gray-700 rounded-xl focus:ring-4 focus:ring-gray-700/50 focus:border-gray-600 outline-none transition-all duration-200 text-gray-100 placeholder-gray-500 hover:border-gray-600 shadow-sm"
                    placeholder="John Doe"
                  />
                </div>
              </div>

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
                    minLength={6}
                    className="w-full pl-12 pr-4 py-4 bg-gray-800/50 border border-gray-700 rounded-xl focus:ring-4 focus:ring-gray-700/50 focus:border-gray-600 outline-none transition-all duration-200 text-gray-100 placeholder-gray-500 hover:border-gray-600 shadow-sm"
                    placeholder="••••••••"
                  />
                </div>
                <p className="mt-2 text-xs text-gray-500 ml-1">Minimum 6 characters</p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-white py-4 rounded-xl font-bold text-lg shadow-xl shadow-emerald-900/30 hover:shadow-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] mt-8 overflow-hidden"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign Up</span>
                      <span className="inline-block group-hover:translate-x-1 transition-transform">→</span>
                    </>
                  )}
                </span>
              </button>
            </form>

            {/* Footer link */}
            <div className="mt-8 text-center">
              <p className="text-gray-400">
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-emerald-400 hover:text-teal-400 transition-colors">
                  Login here →
                </Link>
              </p>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
