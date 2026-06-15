import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { problemsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Send, User, Phone, Mail, AlertCircle, FileText, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import PremiumBackground from '../components/PremiumBackground';

const SubmitProblem = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    user_name: user?.full_name || '',
    mobile_number: user?.mobile_number || '',
    email: user?.email || '',
    tool_name: '',
    problem_description: '',
    category: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.user_name || !formData.mobile_number || !formData.tool_name || !formData.problem_description) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await problemsAPI.submit(formData);
      toast.success('Problem shared successfully! Others can now help you solve it.');
      navigate('/problems');
    } catch (error) {
      console.error('Error submitting problem:', error);
      let errorMessage = 'Failed to submit problem';
      const detail = error.response?.data?.detail;
      if (typeof detail === 'string') {
        errorMessage = detail;
      } else if (Array.isArray(detail) && detail.length > 0) {
        errorMessage = detail.map(e => e.msg || e.message || JSON.stringify(e)).join(', ');
      } else if (detail && typeof detail === 'object') {
        errorMessage = detail.msg || detail.message || JSON.stringify(detail);
      }
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    'DevOps',
    'Cloud Computing',
    'Programming',
    'System Administration',
    'Databases',
    'Version Control',
    'Security',
    'Networking',
    'Other'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-12 relative overflow-hidden">
      {/* Premium Background */}
      <PremiumBackground variant="problems" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-4">
            <AlertCircle className="h-8 w-8 text-orange-400" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-400 via-red-400 to-pink-400 bg-clip-text text-transparent">
              Share Your Problem
            </h1>
            <AlertCircle className="h-8 w-8 text-red-400" />
          </div>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Facing an issue with a tool or technology? Share it here and let others help you solve it!
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-gray-900/80 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-black/50 border border-gray-800 p-8">
          <div className="space-y-6">
            {/* Personal Information Section */}
            <div className="border-b border-gray-800 pb-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-orange-400" />
                Your Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Full Name <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <input
                      type="text"
                      name="user_name"
                      value={formData.user_name}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-900/50 transition-all outline-none text-gray-100 placeholder-gray-500"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                {/* Mobile */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Mobile Number <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <input
                      type="tel"
                      name="mobile_number"
                      value={formData.mobile_number}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-900/50 transition-all outline-none text-gray-100 placeholder-gray-500"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email (Optional)
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-900/50 transition-all outline-none text-gray-100 placeholder-gray-500"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Problem Information Section */}
            <div>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Wrench className="h-5 w-5 text-red-400" />
                Problem Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Tool Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tool / Tech Stack <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Wrench className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <input
                      type="text"
                      name="tool_name"
                      value={formData.tool_name}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-red-500 focus:ring-2 focus:ring-red-900/50 transition-all outline-none text-gray-100 placeholder-gray-500"
                      placeholder="Jenkins, GitHub Actions, Docker..."
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-red-500 focus:ring-2 focus:ring-red-900/50 transition-all outline-none text-gray-100 appearance-none cursor-pointer"
                  >
                    <option value="">Auto-detect</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-gray-500" />
                    Problem Description <span className="text-red-400">*</span>
                  </div>
                </label>
                <textarea
                  name="problem_description"
                  value={formData.problem_description}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-red-500 focus:ring-2 focus:ring-red-900/50 transition-all outline-none text-gray-100 placeholder-gray-500 resize-none"
                  placeholder="Describe the issue you're facing in detail. Include error messages, what you've tried, and any relevant context..."
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white font-bold text-lg rounded-2xl hover:shadow-lg shadow-orange-900/30 transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    Share Your Problem
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Info Note */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>Your problem will appear in "Solve The Problem" section where others can help you.</p>
        </div>
      </div>
    </div>
  );
};

export default SubmitProblem;
