import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Share2, Sparkles, ArrowRight, Code, Phone, AlertCircle, Wrench, Zap, Star, Trophy, Award, Coins, TrendingUp, BookOpen, Target, Gift, Lightbulb, MessageCircle, CheckCircle } from 'lucide-react';
import CombinedLogo from '../components/CombinedLogo';
import PremiumBackground from '../components/PremiumBackground';
import { pointsAPI } from '../services/api';

const Home = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await pointsAPI.getLeaderboard(5);
      setLeaderboard(response.data.leaderboard || []);
    } catch (error) {
      console.log('Leaderboard not available yet');
      setLeaderboard([]);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  // Skills data with verified working icons
  const skills = [
    { name: 'Python', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
    { name: 'Java', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg' },
    { name: 'JavaScript', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg' },
    { name: 'C++', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg' },
    { name: 'C#', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-original.svg' },
    { name: 'HTML5', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg' },
    { name: 'CSS3', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg' },
    { name: 'React', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
    { name: 'Angular', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/angularjs/angularjs-original.svg' },
    { name: 'Node.js', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
    { name: 'Spring', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/spring/spring-original.svg' },
    { name: 'Docker', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg' },
    { name: 'Kubernetes', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-plain.svg' },
    { name: 'AWS', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg' },
    { name: 'Azure', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azure/azure-original.svg' },
    { name: 'GCP', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/googlecloud/googlecloud-original.svg' },
    { name: 'Terraform', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/terraform/terraform-original.svg' },
    { name: 'Ansible', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/ansible/ansible-original.svg' },
    { name: 'Linux', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg' },
    { name: 'Jenkins', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jenkins/jenkins-original.svg' },
    { name: 'JFrog', logo: 'https://cdn.simpleicons.org/jfrog/41BF47' },
    { name: 'SonarQube', logo: 'https://cdn.simpleicons.org/sonarqube/4E9BCD' },
    { name: 'GitLab', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/gitlab/gitlab-original.svg' },
    { name: 'GitHub', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg' },
    { name: 'ArgoCD', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/argocd/argocd-original.svg' },
    { name: 'Git', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg' },
    { name: 'MySQL', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg' },
    { name: 'PostgreSQL', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
    { name: 'MongoDB', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg' },
    { name: 'Redis', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg' },
    { name: 'Snowflake', logo: 'https://cdn.simpleicons.org/snowflake/29B5E8' },
    { name: 'Oracle', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/oracle/oracle-original.svg' },
    { name: 'Prometheus', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prometheus/prometheus-original.svg' },
    { name: 'Grafana', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/grafana/grafana-original.svg' },
    { name: 'Nginx', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nginx/nginx-original.svg' },
    { name: 'Kafka', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/apachekafka/apachekafka-original.svg' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black relative overflow-hidden">
      {/* Premium Background */}
      <PremiumBackground variant="default" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12">
        
        {/* ========== SECTION 1: Welcome - Learn Share Grow ========== */}
        <div className="text-center mb-16">
          <div className="inline-block animate-bounce-slow">
            <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-3xl border border-emerald-500/30 px-8 py-6 shadow-2xl shadow-emerald-900/20">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 via-teal-400/20 to-green-600/20 rounded-3xl blur-xl"></div>
              <div className="relative">
                <p className="text-base text-emerald-400 font-semibold mb-2 flex items-center justify-center gap-2">
                  <Sparkles className="h-5 w-5 animate-pulse" />
                  Welcome to Skill Hub Connect
                  <Sparkles className="h-5 w-5 animate-pulse" />
                </p>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-green-500 bg-clip-text text-transparent">
                  Connect • Share • Grow
                </h1>
                <p className="text-gray-300 mt-3">Share skills, solve problems & get recognized</p>
              </div>
            </div>
          </div>
        </div>

        {/* ========== SECTION 2: How SkillHub Works (with descriptions) ========== */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-10">
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-green-500 bg-clip-text text-transparent">
              How Skill Hub Connect Works
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1: Share Your Skill */}
            <div className="bg-gray-900/60 backdrop-blur rounded-2xl p-6 border border-emerald-500/30 hover:border-emerald-500/50 transition-all hover:-translate-y-2 group">
              <div className="bg-emerald-500/20 rounded-xl p-4 w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Share2 className="h-8 w-8 text-emerald-400" />
              </div>
              <div className="text-center">
                <span className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">Step 1</span>
                <h3 className="text-xl text-white font-bold mt-1 mb-2">Share Your Skill</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Have expertise in any technology? Share your knowledge with others. List your skills like Python, AWS, DevOps, and help colleagues learn.
                </p>
                <div className="mt-3 inline-flex items-center gap-1 text-yellow-400 font-semibold text-sm">
                  <Coins className="h-4 w-4" /> +40 Points
                </div>
              </div>
            </div>

            {/* Step 2: Share Your Problem */}
            <div className="bg-gray-900/60 backdrop-blur rounded-2xl p-6 border border-orange-500/30 hover:border-orange-500/50 transition-all hover:-translate-y-2 group">
              <div className="bg-orange-500/20 rounded-xl p-4 w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                <AlertCircle className="h-8 w-8 text-orange-400" />
              </div>
              <div className="text-center">
                <span className="text-xs text-orange-400 font-semibold uppercase tracking-wider">Step 2</span>
                <h3 className="text-xl text-white font-bold mt-1 mb-2">Share Your Problem</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Facing an issue with Jenkins, GitHub Actions, or any tool? Share your problem and let skilled colleagues help you find solutions quickly.
                </p>
                <div className="mt-3 inline-flex items-center gap-1 text-gray-400 font-semibold text-sm">
                  <MessageCircle className="h-4 w-4" /> Get Help Fast
                </div>
              </div>
            </div>

            {/* Step 3: Solve Problems */}
            <div className="bg-gray-900/60 backdrop-blur rounded-2xl p-6 border border-teal-400/30 hover:border-teal-400/50 transition-all hover:-translate-y-2 group">
              <div className="bg-teal-400/20 rounded-xl p-4 w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Wrench className="h-8 w-8 text-teal-400" />
              </div>
              <div className="text-center">
                <span className="text-xs text-teal-400 font-semibold uppercase tracking-wider">Step 3</span>
                <h3 className="text-xl text-white font-bold mt-1 mb-2">Solve Problems</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Browse problems shared by others. Use your expertise to help solve issues. Earn points and recognition for every problem you resolve.
                </p>
                <div className="mt-3 inline-flex items-center gap-1 text-yellow-400 font-semibold text-sm">
                  <Coins className="h-4 w-4" /> +60 Points
                </div>
              </div>
            </div>

            {/* Step 4: Earn & Redeem */}
            <div className="bg-gray-900/60 backdrop-blur rounded-2xl p-6 border border-yellow-500/30 hover:border-yellow-500/50 transition-all hover:-translate-y-2 group">
              <div className="bg-yellow-500/20 rounded-xl p-4 w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Gift className="h-8 w-8 text-yellow-400" />
              </div>
              <div className="text-center">
                <span className="text-xs text-yellow-400 font-semibold uppercase tracking-wider">Step 4</span>
                <h3 className="text-xl text-white font-bold mt-1 mb-2">Earn & Redeem</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Accumulate points by sharing skills and solving problems. Convert your points to rewards. Top contributors get featured on the leaderboard!
                </p>
                <div className="mt-3 inline-flex items-center gap-1 text-yellow-400 font-semibold text-sm">
                  <Trophy className="h-4 w-4" /> 10 pts = ₹1
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========== SECTION 3: Popular Skills (Round Icons) ========== */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 via-teal-300 to-green-500 bg-clip-text text-transparent inline-flex items-center gap-3">
              <Sparkles className="h-6 w-6 text-emerald-400" />
              Popular Skills on Skill Hub Connect
              <Sparkles className="h-6 w-6 text-emerald-400" />
            </h2>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-9 gap-4">
            {skills.map((tool, index) => (
              <div 
                key={index} 
                className="group flex flex-col items-center"
                style={{ animation: `skill-float 4s ease-in-out infinite`, animationDelay: `${(index % 12) * 0.2}s` }}
              >
                <div className="relative bg-gray-800/90 w-16 h-16 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-2 border border-gray-700/50 group-hover:border-emerald-400/50 p-3 shadow-lg group-hover:shadow-emerald-500/20">
                  <img 
                    src={tool.logo} 
                    alt={tool.name}
                    className="w-full h-full object-contain brightness-90 group-hover:brightness-110"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = `<span class="text-xl font-bold text-gray-500">${tool.name.charAt(0)}</span>`;
                    }}
                  />
                </div>
                <span className="mt-2 text-xs sm:text-sm font-semibold text-gray-400 group-hover:text-emerald-400 text-center truncate w-full">
                  {tool.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ========== SECTION 4: Top Contributors (Left) + Earn Points & CTA (Right) ========== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* LEFT: Top Contributors */}
          <div className="bg-gray-900/60 backdrop-blur-xl rounded-2xl border border-gray-800 overflow-hidden">
            <div className="bg-gradient-to-r from-yellow-500/20 via-amber-500/20 to-orange-500/20 px-5 py-4 border-b border-gray-800">
              <div className="flex items-center justify-center gap-2">
                <Trophy className="h-6 w-6 text-yellow-400" />
                <h3 className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-amber-400 bg-clip-text text-transparent">Top Contributors</h3>
              </div>
            </div>
            
            {loadingLeaderboard ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-yellow-500 mx-auto"></div>
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="p-8 text-center">
                <Trophy className="h-10 w-10 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No contributors yet</p>
                <p className="text-gray-500 text-xs">Be the first to share!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-800/50">
                {leaderboard.map((user, index) => (
                  <div key={user.user_id || index} className="px-5 py-3 flex items-center gap-3 hover:bg-gray-800/30">
                    <span className="text-xl">{user.badge}</span>
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                      index === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500' : 
                      index === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-500' :
                      index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-500' :
                      'bg-gradient-to-br from-emerald-500 to-teal-600'
                    }`}>
                      {user.full_name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm truncate">{user.full_name}</p>
                      <p className="text-gray-500 text-xs">{user.skills_shared} skills • {user.problems_solved} solved</p>
                    </div>
                    <div className="flex items-center gap-1 bg-yellow-500/20 px-2 py-1 rounded-full">
                      <Coins className="h-3 w-3 text-yellow-400" />
                      <span className="text-yellow-400 font-bold text-sm">{user.points}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="px-5 py-3 border-t border-gray-800">
              <Link to="/leaderboard" className="text-emerald-400 hover:text-emerald-300 text-sm font-semibold flex items-center justify-center gap-1">
                View Full Leaderboard <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* RIGHT: Earn Points + CTA */}
          <div className="space-y-6">
            {/* Earn Points */}
            <div className="bg-gradient-to-br from-yellow-500/10 via-amber-500/10 to-orange-500/10 rounded-2xl p-6 border border-yellow-500/30">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Coins className="h-6 w-6 text-yellow-400" />
                <h3 className="text-xl font-bold text-yellow-400">Earn Points & Get Rewards</h3>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-gray-900/50 rounded-xl p-3 text-center border border-gray-700">
                  <Share2 className="h-6 w-6 text-emerald-400 mx-auto mb-1" />
                  <p className="text-white text-xs font-semibold">Share Skill</p>
                  <p className="text-yellow-400 font-bold text-sm">+40 pts</p>
                </div>
                <div className="bg-gray-900/50 rounded-xl p-3 text-center border border-gray-700">
                  <Wrench className="h-6 w-6 text-orange-400 mx-auto mb-1" />
                  <p className="text-white text-xs font-semibold">Solve Problem</p>
                  <p className="text-yellow-400 font-bold text-sm">+60 pts</p>
                </div>
                <div className="bg-gray-900/50 rounded-xl p-3 text-center border border-gray-700">
                  <Gift className="h-6 w-6 text-purple-400 mx-auto mb-1" />
                  <p className="text-white text-xs font-semibold">Redeem</p>
                  <p className="text-yellow-400 font-bold text-sm">10=₹1</p>
                </div>
              </div>
              <p className="text-center text-gray-400 text-xs">Min 200 points for redemption</p>
            </div>

            {/* Ready to Learn CTA */}
            <div className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-700 rounded-2xl p-6 border border-emerald-400/20 shadow-xl shadow-emerald-900/30">
              <Sparkles className="h-7 w-7 text-emerald-200 mx-auto mb-3 animate-pulse" />
              <h3 className="text-2xl font-bold text-white text-center mb-2">Ready to Connect, Share & Grow?</h3>
              <p className="text-emerald-100 text-center text-sm mb-5">Join Skill Hub Connect • Earn Points • Get Recognized</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link to="/login" className="flex-1 py-3 rounded-xl font-bold text-center bg-white text-emerald-600 hover:scale-[1.02] transition-transform">
                  <span className="flex items-center justify-center gap-2">Sign In <ArrowRight className="h-4 w-4" /></span>
                </Link>
                <Link to="/register" className="flex-1 py-3 rounded-xl font-bold text-center border-2 border-white/50 text-white hover:border-white hover:scale-[1.02] transition-all">
                  Get Started →
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Home;
