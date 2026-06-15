import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, LogOut, Code, Plus, Menu, X, AlertCircle, Wrench, ChevronDown, ChevronRight, Mail, Phone, UserCircle, Trophy } from 'lucide-react';
import CombinedLogo from './CombinedLogo';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setProfileDropdownOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="relative bg-gray-900/95 backdrop-blur-xl shadow-lg border-b border-gray-800 sticky top-0 z-50">
      {/* Subtle gradient line at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-24 md:h-28">
          {/* Logo */}
          <div className="flex items-center -ml-4">
            <Link to="/" className="group flex items-center transition-transform duration-300 hover:scale-[1.05]">
              <div className="relative">
                <CombinedLogo size={75} className="group-hover:drop-shadow-[0_0_15px_rgba(16,133,127,0.4)] transition-all duration-300" />
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/about" className="relative text-gray-300 hover:text-emerald-400 font-bold transition-all duration-200 group text-sm">
              <span>About</span>
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 group-hover:w-full transition-all duration-300"></span>
            </Link>
            
            {isAuthenticated && (
              <>
                {/* Skills Section */}
                <Link to="/skills" className="relative text-gray-300 hover:text-emerald-400 font-bold transition-all duration-200 group text-sm">
                  <span className="flex items-center gap-1">
                    <Code className="h-4 w-4" />
                    Skills
                  </span>
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 group-hover:w-full transition-all duration-300"></span>
                </Link>
                
                <Link 
                  to="/submit-skill" 
                  className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-emerald-900/30 transition-all duration-300 hover:scale-105 text-sm"
                >
                  <Plus className="h-3 w-3" />
                  Share
                </Link>

                {/* Problems Section */}
                <Link to="/problems" className="relative text-gray-300 hover:text-orange-400 font-bold transition-all duration-200 group text-sm">
                  <span className="flex items-center gap-1">
                    <Wrench className="h-4 w-4" />
                    Problems
                  </span>
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-400 group-hover:w-full transition-all duration-300"></span>
                </Link>

                <Link 
                  to="/submit-problem" 
                  className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-orange-900/30 transition-all duration-300 hover:scale-105 text-sm"
                >
                  <AlertCircle className="h-3 w-3" />
                  Share
                </Link>

                {/* Leaderboard */}
                <Link to="/leaderboard" className="relative text-gray-300 hover:text-yellow-400 font-bold transition-all duration-200 group text-sm">
                  <span className="flex items-center gap-1">
                    <Trophy className="h-4 w-4" />
                    Leaderboard
                  </span>
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-yellow-400 group-hover:w-full transition-all duration-300"></span>
                </Link>
                
                {/* Profile Dropdown */}
                <div className="relative ml-2" ref={dropdownRef}>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center space-x-2 text-gray-300 hover:text-emerald-400 transition-colors duration-200 group px-3 py-2 rounded-xl hover:bg-gray-800"
                  >
                    <div className="bg-gray-800 p-1.5 rounded-lg group-hover:bg-gray-700 transition-colors border border-gray-700">
                      <User className="h-4 w-4 text-emerald-400" strokeWidth={2.5} />
                    </div>
                    <span className="font-bold max-w-[100px] truncate">{user?.full_name}</span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-2xl overflow-hidden bg-gray-800/95 backdrop-blur-xl shadow-2xl border border-gray-700/50 z-[100]">
                      {/* Profile header - iOS style */}
                      <div className="px-4 py-4 bg-gray-800/80 border-b border-gray-700/50">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0">
                            <User className="h-6 w-6 text-white" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-white font-semibold truncate">{user?.full_name || 'User'}</p>
                            <p className="text-gray-400 text-sm truncate">{user?.email || 'No email'}</p>
                            {user?.mobile_number && (
                              <p className="text-gray-500 text-xs flex items-center gap-1 mt-0.5">
                                <Phone className="h-3 w-3" /> {user?.mobile_number}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      {/* Grouped list - iPhone premium */}
                      <div className="py-2">
                        <Link to="/profile" onClick={() => setProfileDropdownOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center"><UserCircle className="h-4 w-4 text-emerald-400" /></div>
                            <span className="font-medium text-gray-100">My Profile</span>
                          </div>
                          <ChevronRight className="h-5 w-5 text-gray-500" />
                        </Link>
                        <Link to="/profile?tab=skills" onClick={() => setProfileDropdownOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center"><Code className="h-4 w-4 text-emerald-400" /></div>
                            <span className="font-medium text-gray-100">My Skills</span>
                          </div>
                          <ChevronRight className="h-5 w-5 text-gray-500" />
                        </Link>
                        <Link to="/profile?tab=problems" onClick={() => setProfileDropdownOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center"><AlertCircle className="h-4 w-4 text-orange-400" /></div>
                            <span className="font-medium text-gray-100">My Problems</span>
                          </div>
                          <ChevronRight className="h-5 w-5 text-gray-500" />
                        </Link>
                        <Link to="/leaderboard" onClick={() => setProfileDropdownOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center"><Trophy className="h-4 w-4 text-yellow-400" /></div>
                            <span className="font-medium text-gray-100">Leaderboard</span>
                          </div>
                          <ChevronRight className="h-5 w-5 text-gray-500" />
                        </Link>
                      </div>
                      <div className="border-t border-gray-700/50 py-2">
                        <button onClick={handleLogout} className="w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors text-red-400">
                          <div className="flex items-center gap-3">
                            <LogOut className="h-4 w-4" />
                            <span className="font-medium">Logout</span>
                          </div>
                          <ChevronRight className="h-5 w-5 text-gray-500" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
            
            {!isAuthenticated && (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-gray-300 hover:text-emerald-400 font-bold transition-colors duration-200">
                  Login
                </Link>
                <Link to="/register" className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 py-2.5 rounded-xl font-bold hover:shadow-lg hover:shadow-emerald-900/30 transition-all duration-200 hover:scale-[1.02]">
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-300 hover:text-emerald-400"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu - iPhone premium grouped list */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0a0a0a] border-t border-gray-800">
          <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
            {isAuthenticated && (
              <div className="rounded-2xl bg-gray-800/60 overflow-hidden border border-gray-700/50">
                <div className="px-4 py-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0">
                    <User className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-white font-semibold truncate">{user?.full_name}</p>
                    <p className="text-gray-400 text-sm truncate">{user?.email}</p>
                  </div>
                </div>
              </div>
            )}
            <div className="rounded-2xl bg-gray-800/60 overflow-hidden border border-gray-700/50">
              <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors border-b border-gray-700/30">
                <span className="font-medium text-gray-100">About</span>
                <ChevronRight className="h-5 w-5 text-gray-500" />
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to="/skills" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors border-b border-gray-700/30">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center"><Code className="h-4 w-4 text-emerald-400" /></div>
                      <span className="font-medium text-gray-100">Skills</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-500" />
                  </Link>
                  <Link to="/submit-skill" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors border-b border-gray-700/30">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center"><Plus className="h-4 w-4 text-emerald-400" /></div>
                      <span className="font-medium text-gray-100">Share Skill</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-500" />
                  </Link>
                  <Link to="/problems" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors border-b border-gray-700/30">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center"><Wrench className="h-4 w-4 text-orange-400" /></div>
                      <span className="font-medium text-gray-100">Problems</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-500" />
                  </Link>
                  <Link to="/submit-problem" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors border-b border-gray-700/30">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center"><AlertCircle className="h-4 w-4 text-orange-400" /></div>
                      <span className="font-medium text-gray-100">Share Problem</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-500" />
                  </Link>
                  <Link to="/my-skills" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors border-b border-gray-700/30">
                    <span className="font-medium text-gray-100">My Skills</span>
                    <ChevronRight className="h-5 w-5 text-gray-500" />
                  </Link>
                  <Link to="/leaderboard" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center"><Trophy className="h-4 w-4 text-yellow-400" /></div>
                      <span className="font-medium text-gray-100">Leaderboard</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-500" />
                  </Link>
                </>
              ) : null}
            </div>
            {isAuthenticated && (
              <div className="rounded-2xl bg-gray-800/60 overflow-hidden border border-gray-700/50">
                <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors text-red-400">
                  <span className="font-medium">Logout</span>
                  <ChevronRight className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            )}
            {!isAuthenticated && (
              <div className="rounded-2xl bg-gray-800/60 overflow-hidden border border-gray-700/50">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors border-b border-gray-700/30">
                  <span className="font-medium text-gray-100">Login</span>
                  <ChevronRight className="h-5 w-5 text-gray-500" />
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-4 py-3.5 active:bg-gray-700/50 transition-colors">
                  <span className="font-medium text-gray-100">Sign Up</span>
                  <ChevronRight className="h-5 w-5 text-gray-500" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
