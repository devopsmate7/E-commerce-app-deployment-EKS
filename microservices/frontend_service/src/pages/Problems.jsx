import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { problemsAPI } from '../services/api';
import { Search, Filter, User, Phone, Mail, Clock, AlertCircle, Wrench, Plus, RefreshCw, CheckCircle, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import PremiumBackground from '../components/PremiumBackground';

const Problems = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const location = useLocation();

  useEffect(() => {
    fetchProblems();
  }, [location.key]);

  const fetchProblems = async (showRefreshToast = false) => {
    try {
      const response = await problemsAPI.getAll();
      let problemsData = Array.isArray(response.data) ? response.data : [];
      setProblems(problemsData);
      
      if (problemsData.length === 0) {
        console.log('No problems found yet.');
      }
      if (showRefreshToast) {
        toast.success(`Found ${problemsData.length} problem${problemsData.length !== 1 ? 's' : ''}`);
      }
    } catch (error) {
      console.error('Error fetching problems:', error);
      toast.error('Failed to load problems');
      setProblems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProblems(true);
  };

  const filteredProblems = problems.filter(problem => {
    const matchesSearch = 
      problem.tool_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      problem.problem_description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      problem.user_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !selectedStatus || problem.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'open': return 'bg-orange-900/50 text-orange-400 border-orange-700';
      case 'in progress': return 'bg-blue-900/50 text-blue-400 border-blue-700';
      case 'solved': return 'bg-green-900/50 text-green-400 border-green-700';
      default: return 'bg-gray-800 text-gray-400 border-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'open': return <AlertCircle className="h-3 w-3" />;
      case 'in progress': return <Clock className="h-3 w-3" />;
      case 'solved': return <CheckCircle className="h-3 w-3" />;
      default: return <HelpCircle className="h-3 w-3" />;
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-12 relative overflow-hidden">
      {/* Premium Background */}
      <PremiumBackground variant="problems" />

      <div className="relative z-10">
        {/* Header and Actions */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <div className="mb-12 text-center">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-orange-400 via-red-400 to-pink-400 bg-clip-text text-transparent mb-4 tracking-tight">
              Solve The Problem
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
              Browse problems shared by others. Pick one and help someone solve their issue!
            </p>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/submit-problem"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 text-white font-bold text-lg rounded-2xl hover:shadow-lg shadow-orange-900/30 transition-all duration-300 hover:scale-105"
              >
                <Plus className="h-5 w-5" />
                Share Your Problem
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
                  placeholder="Search problems or tools..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-800/50 border border-gray-700 rounded-2xl focus:border-gray-600 focus:ring-4 focus:ring-gray-700/50 transition-all duration-300 outline-none text-gray-100 placeholder-gray-500"
                />
              </div>

              {/* Status Filter */}
              <div className="relative group">
                <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500 z-10 pointer-events-none" />
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-800/50 border border-gray-700 rounded-2xl focus:border-gray-600 focus:ring-4 focus:ring-gray-700/50 transition-all duration-300 outline-none text-gray-100 appearance-none cursor-pointer"
                >
                  <option value="">All Status</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Solved">Solved</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center px-4 py-2 rounded-full bg-gray-800 text-gray-200 font-semibold shadow-sm border border-gray-700">
                {filteredProblems.length}
              </span>
              <p className="text-gray-400 font-medium">
                problem{filteredProblems.length !== 1 ? 's' : ''} found
              </p>
            </div>
          </div>
        </div>

        {/* Problems Grid */}
        <div className="w-full px-4 sm:px-6 lg:px-8">
          {filteredProblems.length === 0 ? (
            <div className="text-center py-20 max-w-7xl mx-auto">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-800 mb-6 border border-gray-700">
                <Search className="h-10 w-10 text-gray-500" />
              </div>
              <p className="text-gray-200 text-xl font-medium mb-2">No problems found</p>
              <p className="text-gray-500 mb-6">Be the first to share a problem!</p>
              <Link
                to="/submit-problem"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold rounded-xl hover:shadow-lg transition-all"
              >
                <Plus className="h-5 w-5" />
                Share Your Problem
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
              {filteredProblems.map((problem, index) => (
                <div
                  key={problem.id || index}
                  className="group relative bg-gray-900/80 backdrop-blur-xl rounded-3xl p-6 border border-gray-800 hover:border-gray-700 transition-all duration-300 hover:-translate-y-2 shadow-xl shadow-black/30 hover:shadow-2xl hover:shadow-black/50"
                >
                  {/* Category Badge */}
                  {problem.category && (
                    <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(problem.category)}`}>
                      {problem.category}
                    </span>
                  )}

                  {/* Tool Name */}
                  <div className="flex items-center gap-2 mb-2">
                    <Wrench className="h-5 w-5 text-orange-400" />
                    <h3 className="text-2xl font-bold text-white pr-20 group-hover:text-orange-400 transition-colors">
                      {problem.tool_name}
                    </h3>
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-2 mb-4">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(problem.status)}`}>
                      {getStatusIcon(problem.status)}
                      {problem.status}
                    </span>
                    {problem.solved_by && (
                      <span className="text-gray-500 text-sm">
                        by {problem.solved_by}
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-gray-400 text-sm mb-6 line-clamp-3">
                    {problem.problem_description}
                  </p>

                  {/* Divider */}
                  <div className="border-t border-gray-800 pt-4 mb-4"></div>

                  {/* Contact Info */}
                  <div className="space-y-3">
                    {/* User Name */}
                    <div className="flex items-center gap-3 text-gray-200">
                      <div className="bg-gray-800 p-2 rounded-lg border border-gray-700">
                        <User className="h-4 w-4 text-gray-400" />
                      </div>
                      <span className="font-semibold">{problem.user_name}</span>
                    </div>

                    {/* Mobile */}
                    <div className="flex items-center gap-3 text-gray-400">
                      <div className="bg-gray-800 p-2 rounded-lg border border-gray-700">
                        <Phone className="h-4 w-4 text-gray-400" />
                      </div>
                      <a 
                        href={`tel:${problem.mobile_number}`}
                        className="hover:text-gray-200 transition-colors"
                      >
                        {problem.mobile_number}
                      </a>
                    </div>

                    {/* Email */}
                    {problem.email && (
                      <div className="flex items-center gap-3 text-gray-400">
                        <div className="bg-gray-800 p-2 rounded-lg border border-gray-700">
                          <Mail className="h-4 w-4 text-gray-400" />
                        </div>
                        <a 
                          href={`mailto:${problem.email}`}
                          className="hover:text-gray-200 transition-colors truncate"
                        >
                          {problem.email}
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Posted Time */}
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-800 text-gray-500 text-xs">
                    <Clock className="h-3 w-3" />
                    Posted {new Date(problem.created_at).toLocaleDateString()}
                  </div>

                  {/* Connect Button */}
                  <a
                    href={`tel:${problem.mobile_number}`}
                    className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold rounded-xl hover:shadow-lg shadow-orange-900/30 transition-all duration-300"
                  >
                    <Phone className="h-4 w-4" />
                    Contact to Help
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

export default Problems;
