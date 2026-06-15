import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Trophy, Award, Coins, Star, TrendingUp, 
  ArrowRight, Crown, Medal, Gift, Sparkles,
  Code, Wrench, Users, Zap
} from 'lucide-react';
import { pointsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PremiumBackground from '../components/PremiumBackground';

const Leaderboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overall');
  const [leaderboard, setLeaderboard] = useState([]);
  const [userPoints, setUserPoints] = useState(null);
  const [loading, setLoading] = useState(true);
  const [redeemAmount, setRedeemAmount] = useState(200);
  const [redeeming, setRedeeming] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [leaderboardRes, pointsRes] = await Promise.all([
        pointsAPI.getLeaderboard(10),
        user?.id ? pointsAPI.getUserPoints(user.id).catch(() => null) : Promise.resolve(null)
      ]);
      
      setLeaderboard(leaderboardRes.data.leaderboard || []);
      if (pointsRes?.data) {
        setUserPoints(pointsRes.data);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
      setLeaderboard([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async () => {
    if (!user?.id || redeemAmount < 200) return;
    
    setRedeeming(true);
    try {
      const response = await pointsAPI.redeemPoints(user.id, redeemAmount);
      alert(`Successfully redeemed ${redeemAmount} points for ₹${redeemAmount / 10}!`);
      // Refresh data
      await fetchData();
    } catch (error) {
      const msg = error.response?.data?.detail || 'Failed to redeem points';
      alert(msg);
    } finally {
      setRedeeming(false);
    }
  };

  const pointsInfo = {
    earning: [
      { action: 'Share a Skill Session', points: '+40 pts', icon: Code },
      { action: 'Solve a Problem', points: '+60 pts', icon: Wrench },
      { action: 'Complete 5 Sessions', points: '+50 pts bonus', icon: Award },
      { action: 'First Week Bonus', points: '+25 pts', icon: Gift },
    ],
    redeeming: [
      { level: 'Bronze', minPoints: 200, reward: '₹20' },
      { level: 'Silver', minPoints: 500, reward: '₹50' },
      { level: 'Gold', minPoints: 1000, reward: '₹100' },
      { level: 'Platinum', minPoints: 2000, reward: '₹200' },
    ]
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black relative overflow-hidden py-20">
      {/* Premium Background */}
      <PremiumBackground variant="leaderboard" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 bg-gray-900/80 backdrop-blur-xl rounded-2xl px-8 py-4 border border-yellow-500/30 shadow-2xl mb-6">
            <Trophy className="h-10 w-10 text-yellow-400" />
            <h1 className="text-4xl font-black bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 bg-clip-text text-transparent">
              Leaderboard
            </h1>
            <Trophy className="h-10 w-10 text-yellow-400" />
          </div>
          <p className="text-gray-400 text-lg">Share skills, solve problems & climb to the top!</p>
        </div>

        {/* User's Points Card */}
        {userPoints && (
          <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-green-500/10 rounded-2xl p-6 border border-emerald-500/30 mb-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-2xl font-bold">
                  {userPoints.full_name?.charAt(0) || 'U'}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{userPoints.full_name}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                      <Code className="h-4 w-4 text-emerald-400" />
                      {userPoints.skills_shared} skills shared
                    </span>
                    <span className="flex items-center gap-1">
                      <Wrench className="h-4 w-4 text-orange-400" />
                      {userPoints.problems_solved} problems solved
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="flex items-center gap-2 bg-yellow-500/20 px-4 py-2 rounded-xl">
                    <Coins className="h-6 w-6 text-yellow-400" />
                    <span className="text-2xl font-bold text-yellow-400">{userPoints.points}</span>
                    <span className="text-yellow-400/70">pts</span>
                  </div>
                  <p className="text-gray-500 text-xs mt-1">≈ ₹{userPoints.inr_value?.toFixed(2)}</p>
                </div>
                {userPoints.can_redeem && (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="200"
                      step="100"
                      max={userPoints.points}
                      value={redeemAmount}
                      onChange={(e) => setRedeemAmount(Math.max(200, parseInt(e.target.value) || 200))}
                      className="w-24 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-center"
                    />
                    <button
                      onClick={handleRedeem}
                      disabled={redeeming || redeemAmount > userPoints.points}
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-yellow-500 to-amber-500 text-black font-bold hover:scale-105 transition-transform disabled:opacity-50"
                    >
                      {redeeming ? 'Processing...' : `Redeem ₹${redeemAmount / 10}`}
                    </button>
                  </div>
                )}
                {!userPoints.can_redeem && (
                  <p className="text-gray-500 text-sm">{userPoints.points_to_next_redemption} pts to unlock redemption</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Points Info Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* How to Earn Points */}
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 border border-emerald-500/30">
            <h3 className="text-lg font-bold text-emerald-400 mb-4 flex items-center gap-2">
              <Coins className="h-5 w-5" />
              How to Earn Points
            </h3>
            <div className="space-y-3">
              {pointsInfo.earning.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-gray-800/50 border border-gray-700/50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-emerald-500/20">
                        <Icon className="h-4 w-4 text-emerald-400" />
                      </div>
                      <span className="text-gray-300">{item.action}</span>
                    </div>
                    <span className="text-emerald-400 font-bold">{item.points}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* How to Redeem */}
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 border border-yellow-500/30">
            <h3 className="text-lg font-bold text-yellow-400 mb-4 flex items-center gap-2">
              <Gift className="h-5 w-5" />
              Points to INR Conversion (10 pts = ₹1)
            </h3>
            <div className="space-y-3">
              {pointsInfo.redeeming.map((item, index) => (
                <div key={index} className={`flex items-center justify-between p-3 rounded-xl border ${
                  item.level === 'Bronze' ? 'bg-orange-900/20 border-orange-500/30' :
                  item.level === 'Silver' ? 'bg-gray-600/20 border-gray-500/30' :
                  item.level === 'Gold' ? 'bg-yellow-900/20 border-yellow-500/30' :
                  'bg-purple-900/20 border-purple-500/30'
                }`}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">
                      {item.level === 'Bronze' ? '🥉' : item.level === 'Silver' ? '🥈' : item.level === 'Gold' ? '🥇' : '💎'}
                    </span>
                    <div>
                      <p className="text-white font-bold">{item.level}</p>
                      <p className="text-gray-400 text-sm">{item.minPoints}+ points</p>
                    </div>
                  </div>
                  <span className="text-yellow-400 font-bold">{item.reward}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="bg-gray-900/80 backdrop-blur-xl rounded-3xl border border-gray-800 overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="bg-gradient-to-r from-yellow-500/20 via-amber-500/20 to-orange-500/20 px-6 py-4 border-b border-gray-800">
            <div className="grid grid-cols-12 gap-4 text-sm font-bold text-gray-400">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-3">Contributor</div>
              <div className="col-span-2 text-center">Skills Shared</div>
              <div className="col-span-2 text-center">Problems Solved</div>
              <div className="col-span-2 text-center">Points</div>
              <div className="col-span-2 text-center">INR Value</div>
            </div>
          </div>
          
          {/* Rows */}
          {loading ? (
            <div className="px-6 py-16 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500 mx-auto mb-4"></div>
              <p className="text-gray-400">Loading leaderboard...</p>
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Trophy className="h-16 w-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-400 mb-2">No Contributors Yet</h3>
              <p className="text-gray-500 mb-6">Be the first to share a skill or solve a problem and start earning points!</p>
              <div className="flex justify-center gap-4">
                <Link to="/submit-skill" className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold hover:scale-105 transition-transform">
                  Share a Skill (+40 pts)
                </Link>
                <Link to="/problems" className="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold hover:scale-105 transition-transform">
                  Solve a Problem (+60 pts)
                </Link>
              </div>
            </div>
          ) : (
            leaderboard.map((entry, index) => (
              <div 
                key={entry.user_id || index}
                className={`px-6 py-4 border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors ${
                  index === 0 ? 'bg-yellow-500/5' : index === 1 ? 'bg-gray-500/5' : index === 2 ? 'bg-orange-500/5' : ''
                }`}
              >
                <div className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-1 text-center">
                    <span className="text-2xl">{entry.badge}</span>
                  </div>
                  <div className="col-span-3 flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                      index === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500' : 
                      index === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-500' :
                      index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-500' :
                      'bg-gradient-to-br from-emerald-500 to-teal-500'
                    }`}>
                      {entry.full_name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="font-bold text-white">{entry.full_name}</p>
                      <p className={`text-xs ${
                        index === 0 ? 'text-yellow-400' : index === 1 ? 'text-gray-400' : index === 2 ? 'text-orange-400' : 'text-emerald-400'
                      }`}>{entry.title}</p>
                    </div>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-emerald-400 font-bold">{entry.skills_shared}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-orange-400 font-bold">{entry.problems_solved}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    <div className="inline-flex items-center gap-1 bg-yellow-500/20 px-3 py-1 rounded-full">
                      <Coins className="h-4 w-4 text-yellow-400" />
                      <span className="text-yellow-400 font-bold">{entry.points}</span>
                    </div>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-green-400 font-bold">₹{(entry.points / 10).toFixed(0)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* CTA */}
        <div className="text-center mt-10">
          <p className="text-gray-400 mb-4">Start contributing today and climb the leaderboard!</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              to="/submit-skill" 
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold hover:scale-105 transition-transform"
            >
              <Code className="h-5 w-5" />
              Share Your Skill (+40 pts)
            </Link>
            <Link 
              to="/problems" 
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold hover:scale-105 transition-transform"
            >
              <Wrench className="h-5 w-5" />
              Solve Problems (+60 pts)
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
