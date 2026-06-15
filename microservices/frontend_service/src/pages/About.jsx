import React from 'react';
import { User, Award, Briefcase, Target, Heart, Share2, AlertCircle, Wrench, Lightbulb, Trophy, Coins, Users } from 'lucide-react';
import PremiumBackground from '../components/PremiumBackground';

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-16 relative overflow-hidden">
      {/* Premium Background */}
      <PremiumBackground variant="default" />
      
      <div className="relative z-10">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent mb-4">
            About SkillHub
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Learn • Share • Grow - A platform for skill sharing, learning & problem solving
          </p>
        </div>
      </div>

      {/* Mission Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="bg-gray-900/80 backdrop-blur-xl rounded-3xl p-12 shadow-2xl shadow-black/50 border border-gray-800">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-3 rounded-xl border border-gray-700">
              <Target className="h-10 w-10 text-emerald-400" />
            </div>
            <h2 className="text-3xl font-bold text-white">
              Our Mission: Learn, Share, Grow
            </h2>
          </div>
          <div className="space-y-6">
            <p className="text-xl text-gray-400 leading-relaxed">
              <strong className="text-gray-200">Why SkillHub?</strong> We believe everyone has something valuable to teach and everyone faces challenges that others can help solve. SkillHub is a platform where professionals can share their skills, learn from others, and help solve problems together.
            </p>
            <p className="text-xl text-gray-400 leading-relaxed">
              Whether you're an expert in Python, Docker, Cloud Computing, or any other technology, you can <strong className="text-gray-200">share your knowledge</strong> and help others grow. At the same time, if you're facing an issue with any tool or technology, you can <strong className="text-gray-200">share your problem</strong> and get help from skilled professionals.
            </p>
            <p className="text-xl text-gray-400 leading-relaxed">
              Our philosophy is simple: <strong className="text-gray-200">When we share knowledge and help each other solve problems, everyone grows.</strong> Connect directly with skilled professionals, learn what you need, give back by sharing what you know, and earn points along the way!
            </p>
          </div>
        </div>
      </div>

      {/* How SkillHub Works */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent mb-12 text-center">How SkillHub Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          
          {/* Share Your Skills */}
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl shadow-black/30 hover:shadow-2xl transition-all duration-300 border border-emerald-500/30 hover:border-emerald-500/50">
            <div className="bg-gradient-to-br from-emerald-500/20 to-teal-500/20 w-16 h-16 rounded-xl flex items-center justify-center mb-6 border border-emerald-500/30">
              <Share2 className="h-8 w-8 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Share Your Skills</h3>
            <p className="text-gray-400 leading-relaxed">
              Have expertise in any technology? Share it with others! Submit your skill - Python, AWS, DevOps, and more. Help fellow professionals learn from your experience.
            </p>
            <p className="text-yellow-400 font-semibold text-sm mt-3 flex items-center gap-1">
              <Coins className="h-4 w-4" /> Earn +40 points per skill shared
            </p>
          </div>

          {/* Share Your Problem */}
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl shadow-black/30 hover:shadow-2xl transition-all duration-300 border border-orange-500/30 hover:border-orange-500/50">
            <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 w-16 h-16 rounded-xl flex items-center justify-center mb-6 border border-orange-500/30">
              <AlertCircle className="h-8 w-8 text-orange-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Share Your Problem</h3>
            <p className="text-gray-400 leading-relaxed">
              Facing an issue with Jenkins, GitHub Actions, Kubernetes, or any tool? Share your problem with the details and let skilled colleagues help you find solutions.
            </p>
            <p className="text-orange-400 font-semibold text-sm mt-3 flex items-center gap-1">
              <Lightbulb className="h-4 w-4" /> Get help from experts
            </p>
          </div>

          {/* Solve Problems */}
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl shadow-black/30 hover:shadow-2xl transition-all duration-300 border border-teal-500/30 hover:border-teal-500/50">
            <div className="bg-gradient-to-br from-teal-500/20 to-cyan-500/20 w-16 h-16 rounded-xl flex items-center justify-center mb-6 border border-teal-500/30">
              <Wrench className="h-8 w-8 text-teal-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Solve Problems</h3>
            <p className="text-gray-400 leading-relaxed">
              Browse problems shared by others. Use your expertise to help solve their issues. Every problem you solve earns you points and recognition!
            </p>
            <p className="text-yellow-400 font-semibold text-sm mt-3 flex items-center gap-1">
              <Coins className="h-4 w-4" /> Earn +60 points per problem solved
            </p>
          </div>

          {/* Learn What You Need */}
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl shadow-black/30 hover:shadow-2xl transition-all duration-300 border border-gray-800 hover:border-gray-700">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 w-16 h-16 rounded-xl flex items-center justify-center mb-6 border border-gray-700">
              <Target className="h-8 w-8 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Learn What You Need</h3>
            <p className="text-gray-400 leading-relaxed">
              Browse skills shared by professionals. Find exactly what you want to learn - from programming to DevOps to cloud computing. Connect directly with experts.
            </p>
          </div>

          {/* Connect Directly */}
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl shadow-black/30 hover:shadow-2xl transition-all duration-300 border border-gray-800 hover:border-gray-700">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 w-16 h-16 rounded-xl flex items-center justify-center mb-6 border border-gray-700">
              <Users className="h-8 w-8 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Connect Directly</h3>
            <p className="text-gray-400 leading-relaxed">
              Found someone with the skill you need? Connect directly with them via phone or email. Build professional connections while learning and growing.
            </p>
          </div>

          {/* Earn Rewards */}
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl shadow-black/30 hover:shadow-2xl transition-all duration-300 border border-yellow-500/30 hover:border-yellow-500/50">
            <div className="bg-gradient-to-br from-yellow-500/20 to-amber-500/20 w-16 h-16 rounded-xl flex items-center justify-center mb-6 border border-yellow-500/30">
              <Trophy className="h-8 w-8 text-yellow-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Earn Rewards</h3>
            <p className="text-gray-400 leading-relaxed">
              Accumulate points by sharing skills and solving problems. Convert points to rewards (10 pts = ₹1). Get featured on the leaderboard as a top contributor!
            </p>
            <p className="text-yellow-400 font-semibold text-sm mt-3 flex items-center gap-1">
              <Award className="h-4 w-4" /> Min 200 points to redeem
            </p>
          </div>
        </div>
      </div>


      {/* CTA Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 rounded-3xl p-12 text-center text-white shadow-2xl shadow-emerald-900/30">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Learn, Share & Grow?
          </h2>
          <p className="text-xl mb-8 text-emerald-100">
            Join SkillHub today - Share skills, solve problems & earn rewards
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/register"
              className="inline-block bg-white text-emerald-600 px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              Get Started
            </a>
            <a
              href="/skills"
              className="inline-block bg-white/20 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border-2 border-white/30 hover:bg-white/30"
            >
              Browse Skills
            </a>
            <a
              href="/problems"
              className="inline-block bg-orange-500/80 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border-2 border-orange-400/30 hover:bg-orange-500"
            >
              Solve Problems
            </a>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default About;
