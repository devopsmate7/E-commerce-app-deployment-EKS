import React, { useState, useEffect } from 'react';
import { X, TrendingUp, Share2, Award, Sparkles, Coins, Wrench, Trophy } from 'lucide-react';

const NotificationBanner = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  const notifications = [
    { icon: Sparkles, text: "✨ Welcome to SkillHub - Learn, Share & Grow!" },
    { icon: Coins, text: "💰 Earn Points: Share Skills (+40 pts) • Solve Problems (+60 pts)" },
    { icon: Share2, text: "🎯 Share your skills and help others learn!" },
    { icon: Wrench, text: "🔧 Solve problems and earn rewards!" },
    { icon: Trophy, text: "🏆 Climb the leaderboard - Become a Top Contributor!" },
    { icon: Award, text: "🎁 Convert Points to INR: 10 pts = ₹1 (Min 200 pts)" }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % notifications.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [notifications.length]);

  if (!isVisible) return null;

  const current = notifications[currentIndex];
  const Icon = current.icon;

  return (
    <div className="relative overflow-hidden z-40">
      <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white shadow-lg border-b border-emerald-500/30">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Icon className="h-5 w-5 flex-shrink-0 animate-bounce text-emerald-400" />
              <div className="relative overflow-hidden flex-1">
                <p className="text-sm font-semibold animate-slide-in whitespace-nowrap bg-gradient-to-r from-emerald-400 via-teal-400 to-green-400 bg-clip-text text-transparent">
                  {current.text}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsVisible(false)}
              className="ml-4 p-1 hover:bg-emerald-500/20 rounded-full transition-colors flex-shrink-0"
            >
              <X className="h-4 w-4 text-emerald-400" />
            </button>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-0.5 bg-gray-800">
          <div 
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 transition-all duration-[4000ms] ease-linear"
            style={{ width: '100%' }}
            key={currentIndex}
          />
        </div>
      </div>
    </div>
  );
};

export default NotificationBanner;
