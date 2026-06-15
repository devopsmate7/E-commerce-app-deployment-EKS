import React from 'react';
import { Star, TrendingUp, Zap, Users, Share2, Code, Wrench, Coins, Trophy, Award } from 'lucide-react';

const MarqueeTicker = () => {
  const messages = [
    { icon: Zap, text: "Learn • Share • Grow", color: "text-emerald-400" },
    { icon: Coins, text: "Earn Points: Share Skills (+40 pts) • Solve Problems (+60 pts)", color: "text-yellow-400" },
    { icon: Share2, text: "Share Your Skills & Help Others Learn", color: "text-teal-400" },
    { icon: Wrench, text: "Solve Problems & Earn Rewards", color: "text-orange-400" },
    { icon: Trophy, text: "Climb the Leaderboard • Become Top Contributor", color: "text-amber-400" },
    { icon: Code, text: "Python • Java • AWS • DevOps • Cloud • Docker", color: "text-emerald-400" },
    { icon: Award, text: "200+ Points = Convert to INR (10 pts = ₹1)", color: "text-yellow-400" },
    { icon: Users, text: "Connect with Skilled Professionals", color: "text-green-400" },
  ];

  return (
    <div className="bg-gray-900 border-y border-gray-800 text-white py-2.5 overflow-hidden shadow-lg relative">
      {/* Gradient overlays for fade effect */}
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-gray-900 to-transparent z-10"></div>
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-gray-900 to-transparent z-10"></div>
      
      <div className="relative flex">
        <div className="flex animate-marquee whitespace-nowrap">
          {messages.map((msg, index) => {
            const Icon = msg.icon;
            return (
              <div key={`first-${index}`} className="flex items-center mx-8 group">
                <div className="p-1.5 rounded-lg bg-gray-800 mr-3 group-hover:bg-gray-700 transition-colors">
                  <Icon className={`h-4 w-4 ${msg.color}`} />
                </div>
                <span className={`text-sm font-bold ${msg.color}`}>{msg.text}</span>
                <span className="mx-6 text-gray-700">•</span>
              </div>
            );
          })}
        </div>
        <div className="flex animate-marquee whitespace-nowrap" aria-hidden="true">
          {messages.map((msg, index) => {
            const Icon = msg.icon;
            return (
              <div key={`second-${index}`} className="flex items-center mx-8 group">
                <div className="p-1.5 rounded-lg bg-gray-800 mr-3 group-hover:bg-gray-700 transition-colors">
                  <Icon className={`h-4 w-4 ${msg.color}`} />
                </div>
                <span className={`text-sm font-bold ${msg.color}`}>{msg.text}</span>
                <span className="mx-6 text-gray-700">•</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MarqueeTicker;
