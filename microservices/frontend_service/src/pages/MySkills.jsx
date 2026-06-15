import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { skillsAPI } from '../services/api';
import { Plus, Trash2, Edit, Award, Clock, MapPin, Sparkles, Code } from 'lucide-react';
import toast from 'react-hot-toast';

const MySkills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMySkills();
  }, []);

  const fetchMySkills = async () => {
    try {
      const response = await skillsAPI.getMySkills();
      setSkills(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching skills:', error);
      toast.error('Failed to load your skills');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (skillId) => {
    if (!window.confirm('Are you sure you want to delete this skill?')) return;
    
    try {
      await skillsAPI.delete(skillId);
      setSkills(prev => prev.filter(s => s.id !== skillId));
      toast.success('Skill deleted successfully');
    } catch (error) {
      toast.error('Failed to delete skill');
    }
  };

  const getLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'intermediate': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'expert': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-indigo-950 via-purple-950 to-black py-12 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-96 h-96 bg-blue-600/20 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-violet-600/20 rounded-full mix-blend-screen filter blur-3xl opacity-15 animate-blob animation-delay-2000"></div>
        
        {/* Sparkles */}
        {[...Array(30)].map((_, i) => {
          const size = 3 + Math.random() * 4;
          const color = Math.random() < 0.5 ? '#ffffff' : '#a78bfa';
          return (
            <div
              key={i}
              className="absolute animate-twinkle"
              style={{
                width: `${size}px`,
                height: `${size}px`,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${1 + Math.random() * 2}s`,
                backgroundColor: color,
                boxShadow: `0 0 ${size * 2}px ${size}px ${color}80`,
                clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
              }}
            ></div>
          );
        })}
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-4">
            <Code className="h-8 w-8 text-blue-400" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-gray-200 to-white bg-clip-text text-transparent">
              My Skills
            </h1>
          </div>
          <p className="text-lg text-gray-300">
            Skills you've shared on SkillHub
          </p>
        </div>

        {/* Add Skill Button */}
        <div className="mb-8 text-center">
          <Link
            to="/submit-skill"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105 border border-blue-400/30"
          >
            <Plus className="h-5 w-5" />
            Add New Skill
            <Sparkles className="h-4 w-4 text-yellow-300 animate-pulse" />
          </Link>
        </div>

        {/* Skills List */}
        {skills.length === 0 ? (
          <div className="text-center py-16 bg-black/40 backdrop-blur-xl rounded-3xl border-2 border-white/10">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 mb-6 border-2 border-white/20">
              <Code className="h-10 w-10 text-gray-400" />
            </div>
            <p className="text-white text-xl font-medium mb-2">No skills shared yet</p>
            <p className="text-gray-400 mb-6">Start sharing your expertise with others!</p>
            <Link
              to="/submit-skill"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-violet-600 text-white font-bold rounded-xl hover:shadow-lg transition-all"
            >
              <Plus className="h-5 w-5" />
              Share Your First Skill
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="bg-black/60 backdrop-blur-xl rounded-2xl p-6 border-2 border-white/10 hover:border-white/20 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-white">{skill.skill_name}</h3>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getLevelColor(skill.experience_level)}`}>
                        <Award className="h-3 w-3" />
                        {skill.experience_level}
                      </span>
                    </div>
                    
                    <p className="text-gray-400 text-sm mb-3">{skill.skill_description}</p>
                    
                    <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                      {skill.category && (
                        <span className="px-2 py-1 rounded bg-white/5">{skill.category}</span>
                      )}
                      {skill.availability && (
                        <span className="flex items-center gap-1 px-2 py-1 rounded bg-white/5">
                          <Clock className="h-3 w-3" />
                          {skill.availability}
                        </span>
                      )}
                      {skill.preferred_mode && (
                        <span className="flex items-center gap-1 px-2 py-1 rounded bg-white/5">
                          <MapPin className="h-3 w-3" />
                          {skill.preferred_mode}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleDelete(skill.id)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                      title="Delete skill"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Browse Skills Link */}
        <div className="mt-12 text-center">
          <Link
            to="/skills"
            className="text-gray-400 hover:text-white transition-colors"
          >
            ← Browse all skills
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MySkills;

