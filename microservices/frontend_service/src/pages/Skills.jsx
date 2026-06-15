import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { skillsAPI } from '../services/api';
import { Search, Filter, User, Phone, Mail, Clock, MapPin, Award, Linkedin, Plus, Sparkles, ExternalLink, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import PremiumBackground from '../components/PremiumBackground';

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const location = useLocation();

  useEffect(() => {
    fetchSkills();
    fetchCategories();
  }, [location.key]);

  const fetchSkills = async (showRefreshToast = false) => {
    try {
      const response = await skillsAPI.getAll();
      let skillsData = Array.isArray(response.data) ? response.data : [];
      setSkills(skillsData);
      
      if (skillsData.length === 0) {
        console.log('No skills found yet. Be the first to share your skill!');
      }
      if (showRefreshToast) {
        toast.success(`Found ${skillsData.length} skill${skillsData.length !== 1 ? 's' : ''}`);
      }
    } catch (error) {
      console.error('Error fetching skills:', error);
      toast.error('Failed to load skills');
      setSkills([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchSkills(true);
  };

  const fetchCategories = async () => {
    try {
      const response = await skillsAPI.getCategories();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Failed to load categories');
    }
  };

  const filteredSkills = skills.filter(skill => {
    const matchesSearch = 
      skill.skill_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skill.skill_description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skill.employee_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || skill.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'bg-green-900/50 text-green-400 border-green-700';
      case 'intermediate': return 'bg-blue-900/50 text-blue-400 border-blue-700';
      case 'expert': return 'bg-purple-900/50 text-purple-400 border-purple-700';
      default: return 'bg-gray-800 text-gray-400 border-gray-700';
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'DevOps': 'bg-orange-900/50 text-orange-400',
      'Cloud Computing': 'bg-sky-900/50 text-sky-400',
      'Programming': 'bg-emerald-900/50 text-emerald-400',
      'System Administration': 'bg-amber-900/50 text-amber-400',
      'Databases': 'bg-pink-900/50 text-pink-400',
      'Version Control': 'bg-indigo-900/50 text-indigo-400',
    };
    return colors[category] || 'bg-gray-800 text-gray-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-12 relative overflow-hidden">
      {/* Premium Background */}
      <PremiumBackground variant="skills" />

      <div className="relative z-10">
        {/* Header and Actions */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <div className="mb-12 text-center">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent mb-4 tracking-tight">
              Discover Skills
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
              Browse skills shared by professionals. Find someone to learn from or share your own expertise!
            </p>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/submit-skill"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 text-white font-bold text-lg rounded-2xl hover:shadow-lg shadow-emerald-900/30 transition-all duration-300 hover:scale-105"
              >
                <Plus className="h-5 w-5" />
                Share Your Skill
              </Link>
              
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-2 px-6 py-4 bg-gray-900/80 text-gray-300 font-semibold rounded-2xl hover:bg-gray-800 transition-all duration-300 border border-gray-700 shadow-lg shadow-black/30 disabled:opacity-50"
              >
                <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-black/50 border border-gray-800 p-8 mb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Search */}
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500 group-focus-within:text-gray-400 transition-colors" />
                <input
                  type="text"
                  placeholder="Search skills or people..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-800/50 border border-gray-700 rounded-2xl focus:border-gray-600 focus:ring-4 focus:ring-gray-700/50 transition-all duration-300 outline-none text-gray-100 placeholder-gray-500"
                />
              </div>

              {/* Category Filter */}
              <div className="relative group">
                <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500 z-10 pointer-events-none" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-800/50 border border-gray-700 rounded-2xl focus:border-gray-600 focus:ring-4 focus:ring-gray-700/50 transition-all duration-300 outline-none text-gray-100 appearance-none cursor-pointer"
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center px-4 py-2 rounded-full bg-gray-800 text-gray-200 font-semibold shadow-sm border border-gray-700">
                {filteredSkills.length}
              </span>
              <p className="text-gray-400 font-medium">
                skill{filteredSkills.length !== 1 ? 's' : ''} available
              </p>
            </div>
          </div>
        </div>

        {/* Skills Grid */}
        <div className="w-full px-4 sm:px-6 lg:px-8">
          {filteredSkills.length === 0 ? (
            <div className="text-center py-20 max-w-7xl mx-auto">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-800 mb-6 border border-gray-700">
                <Search className="h-10 w-10 text-gray-500" />
              </div>
              <p className="text-gray-200 text-xl font-medium mb-2">No skills found</p>
              <p className="text-gray-500 mb-6">Be the first to share your skill!</p>
              <Link
                to="/submit-skill"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-xl hover:shadow-lg transition-all"
              >
                <Plus className="h-5 w-5" />
                Share Your Skill
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
              {filteredSkills.map((skill, index) => (
                <div
                  key={skill.id || index}
                  className="group relative bg-gray-900/80 backdrop-blur-xl rounded-3xl p-6 border border-gray-800 hover:border-gray-700 transition-all duration-300 hover:-translate-y-2 shadow-xl shadow-black/30 hover:shadow-2xl hover:shadow-black/50"
                >
                  {/* Category Badge */}
                  {skill.category && (
                    <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(skill.category)}`}>
                      {skill.category}
                    </span>
                  )}

                  {/* Skill Name */}
                  <h3 className="text-2xl font-bold text-white mb-2 pr-20 group-hover:text-emerald-400 transition-colors">
                    {skill.skill_name}
                  </h3>

                  {/* Experience Level */}
                  <div className="flex items-center gap-2 mb-4">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getLevelColor(skill.experience_level)}`}>
                      <Award className="h-3 w-3" />
                      {skill.experience_level}
                    </span>
                    {skill.years_of_experience > 0 && (
                      <span className="text-gray-500 text-sm">
                        {skill.years_of_experience} year{skill.years_of_experience > 1 ? 's' : ''} exp
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-gray-400 text-sm mb-6 line-clamp-3">
                    {skill.skill_description}
                  </p>

                  {/* Divider */}
                  <div className="border-t border-gray-800 pt-4 mb-4"></div>

                  {/* Contact Info */}
                  <div className="space-y-3">
                    {/* Employee Name */}
                    <div className="flex items-center gap-3 text-gray-200">
                      <div className="bg-gray-800 p-2 rounded-lg border border-gray-700">
                        <User className="h-4 w-4 text-gray-400" />
                      </div>
                      <span className="font-semibold">{skill.employee_name}</span>
                    </div>

                    {/* Mobile */}
                    <div className="flex items-center gap-3 text-gray-400">
                      <div className="bg-gray-800 p-2 rounded-lg border border-gray-700">
                        <Phone className="h-4 w-4 text-gray-400" />
                      </div>
                      <a 
                        href={`tel:${skill.mobile_number}`}
                        className="hover:text-gray-200 transition-colors"
                      >
                        {skill.mobile_number}
                      </a>
                    </div>

                    {/* Email */}
                    {skill.email && (
                      <div className="flex items-center gap-3 text-gray-400">
                        <div className="bg-gray-800 p-2 rounded-lg border border-gray-700">
                          <Mail className="h-4 w-4 text-gray-400" />
                        </div>
                        <a 
                          href={`mailto:${skill.email}`}
                          className="hover:text-gray-200 transition-colors truncate"
                        >
                          {skill.email}
                        </a>
                      </div>
                    )}

                    {/* LinkedIn */}
                    {skill.linkedin_profile && (
                      <div className="flex items-center gap-3 text-gray-400">
                        <div className="bg-gray-800 p-2 rounded-lg border border-gray-700">
                          <Linkedin className="h-4 w-4 text-gray-400" />
                        </div>
                        <a 
                          href={skill.linkedin_profile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-gray-200 transition-colors flex items-center gap-1"
                        >
                          LinkedIn Profile
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Availability & Mode */}
                  <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-800">
                    {skill.availability && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-800 text-gray-400 text-xs border border-gray-700">
                        <Clock className="h-3 w-3" />
                        {skill.availability}
                      </span>
                    )}
                    {skill.preferred_mode && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-800 text-gray-400 text-xs border border-gray-700">
                        <MapPin className="h-3 w-3" />
                        {skill.preferred_mode}
                      </span>
                    )}
                  </div>

                  {/* Connect Button */}
                  <a
                    href={`tel:${skill.mobile_number}`}
                    className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg shadow-emerald-900/30 transition-all duration-300"
                  >
                    <Phone className="h-4 w-4" />
                    Connect Now
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Skills;
