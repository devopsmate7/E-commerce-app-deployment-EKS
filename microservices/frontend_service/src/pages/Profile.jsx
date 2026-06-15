import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { skillsAPI, problemsAPI } from '../services/api';
import { 
  User, Mail, Phone, Calendar, 
  Code, AlertCircle, CheckCircle, Clock, 
  Sparkles, ArrowRight, Share2, Wrench,
  FileText, Activity, Shield, Star
} from 'lucide-react';
import toast from 'react-hot-toast';
import PremiumBackground from '../components/PremiumBackground';

const Profile = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [mySkills, setMySkills] = useState([]);
  const [myProblems, setMyProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const initialTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const [skillsRes, problemsRes] = await Promise.all([
        skillsAPI.getMySkills().catch(() => ({ data: [] })),
        problemsAPI.getMyProblems().catch(() => ({ data: [] }))
      ]);
      setMySkills(skillsRes.data || []);
      setMyProblems(problemsRes.data || []);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      active: { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: CheckCircle },
      pending: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: Clock },
      resolved: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: CheckCircle },
      closed: { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', icon: CheckCircle }
    };
    const badge = badges[status] || badges.active;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.color}`}>
        <Icon className="h-3 w-3" />
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'skills', label: 'My Skills', icon: Code, count: mySkills.length },
    { id: 'problems', label: 'My Problems', icon: AlertCircle, count: myProblems.length }
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 text-lg">Please login to view your profile.</p>
          <Link to="/login" className="text-emerald-400 hover:text-emerald-300 mt-4 inline-block">
            Go to Login →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black relative overflow-hidden py-20">
      {/* Premium Background */}
      <PremiumBackground variant="profile" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="relative mb-10">
          <div className="absolute -inset-4 bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-green-500/20 rounded-[3rem] blur-2xl"></div>
          <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 border border-gray-800 shadow-2xl shadow-black/50">
            <div className="flex flex-col md:flex-row items-center gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 rounded-full blur-lg opacity-50"></div>
                <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-emerald-500 via-teal-500 to-green-500 flex items-center justify-center shadow-2xl">
                  <span className="text-4xl font-bold text-white">
                    {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
              </div>

              {/* User Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-bold text-white mb-2">{user.full_name || 'User'}</h1>
                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-gray-400">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-emerald-400" />
                    <span>{user.email || 'No email'}</span>
                  </div>
                  {user.mobile_number && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-teal-400" />
                      <span>{user.mobile_number}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="flex gap-4">
                <div className="bg-gray-800/50 rounded-2xl p-4 text-center border border-gray-700/50">
                  <div className="text-2xl font-bold text-emerald-400">{mySkills.length}</div>
                  <div className="text-xs text-gray-400 font-medium">Skills Shared</div>
                </div>
                <div className="bg-gray-800/50 rounded-2xl p-4 text-center border border-gray-700/50">
                  <div className="text-2xl font-bold text-orange-400">{myProblems.length}</div>
                  <div className="text-xs text-gray-400 font-medium">Problems Posted</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-white shadow-lg shadow-emerald-900/30'
                    : 'bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700/50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {tab.count !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.id ? 'bg-white/20' : 'bg-gray-700'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        ) : (
          <>
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Quick Actions */}
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-2xl blur-lg opacity-50"></div>
                  <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-800">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Star className="h-5 w-5 text-emerald-400" />
                      Quick Actions
                    </h3>
                    <div className="space-y-3">
                      <Link to="/submit-skill" className="flex items-center gap-3 p-4 rounded-xl bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 hover:border-emerald-500/50 transition-all group">
                        <div className="p-2 rounded-lg bg-emerald-500/20">
                          <Share2 className="h-5 w-5 text-emerald-400" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-white group-hover:text-emerald-400 transition-colors">Share a Skill</div>
                          <div className="text-sm text-gray-400">Help others learn from your expertise</div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-gray-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                      </Link>
                      <Link to="/submit-problem" className="flex items-center gap-3 p-4 rounded-xl bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 hover:border-orange-500/50 transition-all group">
                        <div className="p-2 rounded-lg bg-orange-500/20">
                          <AlertCircle className="h-5 w-5 text-orange-400" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-white group-hover:text-orange-400 transition-colors">Share a Problem</div>
                          <div className="text-sm text-gray-400">Get help from skilled professionals</div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-gray-500 group-hover:text-orange-400 group-hover:translate-x-1 transition-all" />
                      </Link>
                      <Link to="/skills" className="flex items-center gap-3 p-4 rounded-xl bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 hover:border-teal-500/50 transition-all group">
                        <div className="p-2 rounded-lg bg-teal-500/20">
                          <Code className="h-5 w-5 text-teal-400" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-white group-hover:text-teal-400 transition-colors">Browse Skills</div>
                          <div className="text-sm text-gray-400">Discover skills shared by others</div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-gray-500 group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />
                      </Link>
                      <Link to="/problems" className="flex items-center gap-3 p-4 rounded-xl bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 hover:border-red-500/50 transition-all group">
                        <div className="p-2 rounded-lg bg-red-500/20">
                          <Wrench className="h-5 w-5 text-red-400" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-white group-hover:text-red-400 transition-colors">Solve Problems</div>
                          <div className="text-sm text-gray-400">Help others solve their issues</div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-gray-500 group-hover:text-red-400 group-hover:translate-x-1 transition-all" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Activity Summary */}
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-teal-500/20 to-green-500/20 rounded-2xl blur-lg opacity-50"></div>
                  <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-800">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Activity className="h-5 w-5 text-teal-400" />
                      Activity Summary
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 rounded-xl bg-gray-800/50 border border-gray-700/50">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-emerald-500/20">
                            <Code className="h-5 w-5 text-emerald-400" />
                          </div>
                          <span className="text-gray-300">Skills Shared</span>
                        </div>
                        <span className="text-2xl font-bold text-emerald-400">{mySkills.length}</span>
                      </div>
                      <div className="flex items-center justify-between p-4 rounded-xl bg-gray-800/50 border border-gray-700/50">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-orange-500/20">
                            <AlertCircle className="h-5 w-5 text-orange-400" />
                          </div>
                          <span className="text-gray-300">Problems Posted</span>
                        </div>
                        <span className="text-2xl font-bold text-orange-400">{myProblems.length}</span>
                      </div>
                      <div className="flex items-center justify-between p-4 rounded-xl bg-gray-800/50 border border-gray-700/50">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-blue-500/20">
                            <CheckCircle className="h-5 w-5 text-blue-400" />
                          </div>
                          <span className="text-gray-300">Problems Resolved</span>
                        </div>
                        <span className="text-2xl font-bold text-blue-400">
                          {myProblems.filter(p => p.status === 'resolved').length}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Skills Tab */}
            {activeTab === 'skills' && (
              <div className="space-y-4">
                {mySkills.length === 0 ? (
                  <div className="text-center py-16 bg-gray-900/50 rounded-2xl border border-gray-800">
                    <Code className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-400 mb-2">No Skills Shared Yet</h3>
                    <p className="text-gray-500 mb-6">Start sharing your expertise with others</p>
                    <Link to="/submit-skill" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold hover:scale-105 transition-transform">
                      <Share2 className="h-5 w-5" />
                      Share Your First Skill
                    </Link>
                  </div>
                ) : (
                  mySkills.map((skill, index) => (
                    <div key={skill.id || index} className="relative group">
                      <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all"></div>
                      <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-800 hover:border-emerald-500/50 transition-all">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="p-2 rounded-lg bg-emerald-500/20">
                                <Code className="h-5 w-5 text-emerald-400" />
                              </div>
                              <h4 className="text-xl font-bold text-white">{skill.skill_name}</h4>
                              {getStatusBadge(skill.status || 'active')}
                            </div>
                            <p className="text-gray-400 mb-3">{skill.description || 'No description provided'}</p>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {skill.experience_level || 'N/A'}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {formatDate(skill.created_at)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Shield className="h-4 w-4" />
                                {skill.preferred_mode || 'Online'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Problems Tab */}
            {activeTab === 'problems' && (
              <div className="space-y-4">
                {myProblems.length === 0 ? (
                  <div className="text-center py-16 bg-gray-900/50 rounded-2xl border border-gray-800">
                    <AlertCircle className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-400 mb-2">No Problems Posted Yet</h3>
                    <p className="text-gray-500 mb-6">Need help with something? Post a problem and get assistance</p>
                    <Link to="/submit-problem" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold hover:scale-105 transition-transform">
                      <AlertCircle className="h-5 w-5" />
                      Post Your First Problem
                    </Link>
                  </div>
                ) : (
                  myProblems.map((problem, index) => (
                    <div key={problem.id || index} className="relative group">
                      <div className="absolute -inset-1 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all"></div>
                      <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-800 hover:border-orange-500/50 transition-all">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="p-2 rounded-lg bg-orange-500/20">
                                <Wrench className="h-5 w-5 text-orange-400" />
                              </div>
                              <h4 className="text-xl font-bold text-white">{problem.tool_name}</h4>
                              {getStatusBadge(problem.status || 'active')}
                            </div>
                            <p className="text-gray-400 mb-3">{problem.problem_description}</p>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                              {problem.category && (
                                <span className="px-3 py-1 rounded-full bg-gray-800 text-gray-400 text-xs">
                                  {problem.category}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {formatDate(problem.created_at)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;
