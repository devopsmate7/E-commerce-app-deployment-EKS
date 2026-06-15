import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { skillsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Send, User, Phone, Mail, Code, FileText, Clock, MapPin, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import PremiumBackground from '../components/PremiumBackground';

const SubmitSkill = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    employee_name: user?.full_name || '',
    mobile_number: user?.mobile_number || '',
    email: user?.email || '',
    skill_name: '',
    skill_description: '',
    experience_level: 'Intermediate',
    years_of_experience: 1,
    category: '',
    availability: 'Flexible',
    preferred_mode: 'Online'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'years_of_experience' ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.employee_name || !formData.mobile_number || !formData.skill_name || !formData.skill_description) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await skillsAPI.submit(formData);
      toast.success('Skill shared successfully! Others can now find and connect with you.');
      navigate('/skills');
    } catch (error) {
      console.error('Error submitting skill:', error);
      // Handle error - detail can be a string or an array of validation errors
      let errorMessage = 'Failed to submit skill';
      const detail = error.response?.data?.detail;
      if (typeof detail === 'string') {
        errorMessage = detail;
      } else if (Array.isArray(detail) && detail.length > 0) {
        // Pydantic validation errors come as array of objects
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
      <PremiumBackground variant="skills" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-4">
            <Sparkles className="h-8 w-8 text-emerald-400" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent">
              Share Your Skill
            </h1>
            <Sparkles className="h-8 w-8 text-teal-400" />
          </div>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Help others learn! Share your expertise and let people connect with you.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-gray-900/80 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-black/50 border border-gray-800 p-8">
          <div className="space-y-6">
            {/* Personal Information Section */}
            <div className="border-b border-gray-800 pb-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-emerald-400" />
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
                      name="employee_name"
                      value={formData.employee_name}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-900/50 transition-all outline-none text-gray-100 placeholder-gray-500"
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
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-900/50 transition-all outline-none text-gray-100 placeholder-gray-500"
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
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-900/50 transition-all outline-none text-gray-100 placeholder-gray-500"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Skill Information Section */}
            <div className="border-b border-gray-800 pb-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Code className="h-5 w-5 text-teal-400" />
                Skill Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Skill Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Skill Name <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Code className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <input
                      type="text"
                      name="skill_name"
                      value={formData.skill_name}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-teal-500 focus:ring-2 focus:ring-teal-900/50 transition-all outline-none text-gray-100 placeholder-gray-500"
                      placeholder="Docker, Kubernetes, AWS..."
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
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-teal-500 focus:ring-2 focus:ring-teal-900/50 transition-all outline-none text-gray-100 appearance-none cursor-pointer"
                  >
                    <option value="">Auto-detect</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Experience Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Experience Level
                  </label>
                  <select
                    name="experience_level"
                    value={formData.experience_level}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-teal-500 focus:ring-2 focus:ring-teal-900/50 transition-all outline-none text-gray-100 appearance-none cursor-pointer"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>

                {/* Years of Experience */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    name="years_of_experience"
                    value={formData.years_of_experience}
                    onChange={handleChange}
                    min="0"
                    max="50"
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-teal-500 focus:ring-2 focus:ring-teal-900/50 transition-all outline-none text-gray-100"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-gray-500" />
                    Skill Description <span className="text-red-400">*</span>
                  </div>
                </label>
                <textarea
                  name="skill_description"
                  value={formData.skill_description}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-teal-500 focus:ring-2 focus:ring-teal-900/50 transition-all outline-none text-gray-100 placeholder-gray-500 resize-none"
                  placeholder="Describe your skill, what you can teach, and your experience with it..."
                />
              </div>
            </div>

            {/* Availability Section */}
            <div>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5 text-green-400" />
                Availability
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Availability */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    When are you available?
                  </label>
                  <select
                    name="availability"
                    value={formData.availability}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-900/50 transition-all outline-none text-gray-100 appearance-none cursor-pointer"
                  >
                    <option value="Weekdays">Weekdays</option>
                    <option value="Weekends">Weekends</option>
                    <option value="Evenings">Evenings</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>

                {/* Preferred Mode */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      Preferred Mode
                    </div>
                  </label>
                  <select
                    name="preferred_mode"
                    value={formData.preferred_mode}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-900/50 transition-all outline-none text-gray-100 appearance-none cursor-pointer"
                  >
                    <option value="Online">Online</option>
                    <option value="Offline">Offline (In-person)</option>
                    <option value="Both">Both</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-white font-bold text-lg rounded-2xl hover:shadow-lg shadow-emerald-900/30 transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    Share Your Skill
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Info Note */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>Your skill will be visible in Browse Skills where others can find and connect with you.</p>
        </div>
      </div>
    </div>
  );
};

export default SubmitSkill;
