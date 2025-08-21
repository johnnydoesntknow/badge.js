// frontend/src/components/UserDashboard.jsx
import React, { useState, useEffect } from 'react';
import { Copy, Users, Gift, Loader2, ExternalLink, CheckCircle, Trophy, Sparkles, Star, TrendingUp, Share2, Twitter, LogOut, Zap, Clock, Award, BarChart3, AlertCircle, Dices, ArrowUp, Coins } from 'lucide-react';
import SpinWheel from './SpinWheel';

const UserDashboard = ({ email, onLogout }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedText, setCopiedText] = useState('');
  const [hoveredDrop, setHoveredDrop] = useState(null);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showWheel, setShowWheel] = useState(false);
  const [animatedStats, setAnimatedStats] = useState({
    rep: 0,
    referrals: 0,
    drops: 0
  });
  
  const API_URL = process.env.REACT_APP_API_URL || 'http://api.badge.iopn.io';
  
  // Email masking function
  const maskEmail = (email) => {
    if (!email || !email.includes('@')) return email;
    
    const [local, domain] = email.split('@');
    
    if (local.length <= 3) {
      return `${local[0]}***@${domain}`;
    }
    
    return `${local.slice(0, 3)}***@${domain}`;
  };
  
  useEffect(() => {
    fetchDashboardData();
    // Refresh data every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, [email]);

  // Animate numbers when data loads
  useEffect(() => {
    if (dashboardData) {
      animateValue('rep', 0, dashboardData?.user?.total_rep || 0, 2000);
      animateValue('referrals', 0, dashboardData?.user?.successful_referrals || 0, 1500);
      animateValue('drops', 0, dashboardData?.drops?.total || 0, 1800);
    }
  }, [dashboardData]);

  const animateValue = (key, start, end, duration) => {
    const startTime = Date.now();
    const endTime = startTime + duration;
    
    const step = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      
      const value = Math.floor(start + (end - start) * easeOutQuart(progress));
      setAnimatedStats(prev => ({ ...prev, [key]: value }));
      
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    
    requestAnimationFrame(step);
  };

  const easeOutQuart = (x) => {
    return 1 - Math.pow(1 - x, 4);
  };
  
  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`${API_URL}/api/dashboard/${encodeURIComponent(email)}`);
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWheelSpinComplete = (result) => {
    // Refresh dashboard data to show updated REP
    fetchDashboardData();
    
    // Show celebration animation if won
    if (result.rep_earned > 0) {
      // Add celebration effects here if desired
    }
  };
  
  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(''), 2000);
  };
  
  const shareStatsOnTwitter = () => {
    const totalDrops = dashboardData?.drops?.total || 0;
    const bronzeDrops = dashboardData?.drops?.bronze || 0;
    const goldDrops = dashboardData?.drops?.gold || 0;
    const platinumDrops = dashboardData?.drops?.platinum || 0;
    const referrals = dashboardData?.user?.successful_referrals || 0;
    const totalRep = dashboardData?.user?.total_rep || 0;
    
    let text = `I'm officially an @IOPn_io Early Adopter! 🎯\n\n`;
    
    // Add REP if they have any
    if (totalRep > 0) {
      text += `💫 ${totalRep} REP earned\n`;
    }
    
    // Add drop emojis based on what they have
    if (platinumDrops > 0) text += `💎 `;
    if (goldDrops > 0) text += `⭐ `;
    if (bronzeDrops > 0) text += `🏆 `;
    if (totalDrops > 0) text += `\n\n`;
    
    text += `Collected ${totalDrops} drops.\n`;
    text += `Referred ${referrals} builders.\n\n`;
    
    text += `Ready for testnet. Ready for the future.\n\n`;
    text += `The identity revolution starts here 🚀`;
    
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
  };
  
 const getDropDisplay = (tier) => {
  const displays = {
    bronze: {
      image: `${process.env.PUBLIC_URL}/bronze.png`,
      gradient: 'from-orange-400 via-orange-500 to-orange-600',
      glow: 'from-orange-600/30 to-orange-800/30',
      border: 'border-orange-600/50',
      textColor: 'text-orange-400',
      bgColor: 'bg-orange-900/20',
      shadowColor: 'shadow-orange-500/20',
      description: 'Common tier drops',
      animation: 'animate-pulse'
    },
    gold: {
      image: `${process.env.PUBLIC_URL}/gold.png`,
      gradient: 'from-yellow-400 via-yellow-500 to-amber-600',
      glow: 'from-yellow-500/30 to-amber-700/30',
      border: 'border-yellow-500/50',
      textColor: 'text-yellow-400',
      bgColor: 'bg-yellow-900/20',
      shadowColor: 'shadow-yellow-500/20',
      description: 'Rare tier drops',
      animation: 'animate-shimmer'
    },
    platinum: {
      image: `${process.env.PUBLIC_URL}/platinum.png`, 
      gradient: 'from-purple-400 via-pink-400 to-blue-400',
      glow: 'from-purple-500/30 to-blue-500/30',
      border: 'border-purple-500/50',
      textColor: 'text-purple-400',
      bgColor: 'bg-purple-900/20',
      shadowColor: 'shadow-purple-500/20',
      description: 'Ultra-rare tier drops',
      animation: 'animate-float'
    }
  };
  return displays[tier] || displays.bronze;
};
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 w-full h-full bg-black">
        <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-50">
          <source src={`${process.env.PUBLIC_URL}/background-video.mp4`} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/60" />
        
        {/* Animated gradient orbs */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-float-delayed" />
      </div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="border-b border-gray-800 bg-black/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3">
                  Early n-Badge Dashboard
                  <span className="px-3 py-1 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-full text-xs font-medium border border-purple-500/30 animate-shimmer">
                    EARLY ADOPTER
                  </span>
                </h1>
                <p className="text-gray-400 mt-1">{email}</p>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-all hover:scale-105"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Spin Wheel Modal */}
          {showWheel && (
            <SpinWheel 
              email={email}
              onClose={() => setShowWheel(false)}
              onSpinComplete={handleWheelSpinComplete}
            />
          )}

          {/* REP Wheel Promotion - Enhanced */}
          <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border border-purple-500/30 rounded-2xl p-6 mb-8 backdrop-blur-sm relative overflow-hidden group hover:border-purple-400/50 transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-pink-600/10 blur-3xl group-hover:from-purple-600/20 group-hover:to-pink-600/20 transition-all duration-300" />
            
            {/* Animated particles */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-4 left-10 w-2 h-2 bg-purple-400 rounded-full animate-float-particle" />
              <div className="absolute top-8 right-20 w-1 h-1 bg-pink-400 rounded-full animate-float-particle-delayed" />
              <div className="absolute bottom-4 left-1/3 w-1.5 h-1.5 bg-blue-400 rounded-full animate-float-particle" />
            </div>
            
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center animate-pulse group-hover:scale-110 transition-transform">
                  <Dices className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    Spin for REP! 
                    <span className="px-2 py-1 bg-gradient-to-r from-purple-500/30 to-pink-500/30 rounded-full text-xs text-purple-300 animate-pulse">NEW</span>
                  </h3>
                  <p className="text-sm text-gray-300">
                    {dashboardData?.user?.wheel_status?.has_spun 
                      ? `You earned ${dashboardData.user.wheel_status.rep_earned} REP! 🎉`
                      : "One free spin per badge holder - Win up to 1000 REP!"
                    }
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowWheel(true)}
                disabled={dashboardData?.user?.wheel_status?.has_spun}
                className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 group/btn ${
                  dashboardData?.user?.wheel_status?.has_spun
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25'
                }`}
              >
                {dashboardData?.user?.wheel_status?.has_spun ? (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Already Spun
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 group-hover/btn:animate-spin" />
                    Spin Now
                    <ArrowUp className="w-4 h-4 group-hover/btn:translate-y-[-2px] transition-transform" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Testnet Notice - Enhanced */}
          <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-600/30 rounded-2xl p-6 mb-8 backdrop-blur-sm group hover:border-purple-500/40 transition-all">
            <div className="flex items-start gap-4">
              <div className="relative">
                <Zap className="w-6 h-6 text-purple-400" />
                <div className="absolute -inset-1 bg-purple-400/20 rounded-full blur-sm animate-pulse" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-purple-400 mb-2">Testnet Launching Soon</h3>
                <p className="text-gray-300 text-sm">
                  The Early n-Badge claim has closed. As a badge holder, you're guaranteed priority access to our upcoming testnet. 
                  Your early support has secured your place at the forefront of the identity revolution.
                </p>
              </div>
            </div>
          </div>

          {/* Share Your Stats Section - Enhanced */}
          <div className="bg-gray-900/50 rounded-3xl p-6 mb-8 border border-gray-800 backdrop-blur-sm hover:border-gray-700 transition-all group">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Share Your Early Adopter Status</h3>
                  <p className="text-sm text-gray-400">Let the world know you were here first</p>
                </div>
              </div>
              <button
                onClick={shareStatsOnTwitter}
                className="px-6 py-3 bg-white text-black hover:bg-gray-200 rounded-xl font-medium transition-all flex items-center gap-2 group/share hover:scale-105 hover:shadow-lg"
              >
                <Twitter className="w-5 h-5 group-hover/share:rotate-12 transition-transform" />
                Share My Stats
                <Share2 className="w-4 h-4 group-hover/share:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
          
          {/* Stats Overview - Enhanced with animations */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-700/50 backdrop-blur-sm hover:border-purple-500/30 transition-all group hover:scale-105">
              <div className="flex items-center justify-between mb-2">
                <div className="relative">
                  <Zap className="w-8 h-8 text-purple-400" />
                  <div className="absolute -inset-2 bg-purple-400/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="text-xs text-gray-400 font-medium">TOTAL REP</span>
              </div>
              <p className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                {animatedStats.rep}
              </p>
              <p className="text-sm text-gray-400 mt-1">Reputation points</p>
            </div>

            <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-700/50 backdrop-blur-sm hover:border-green-500/30 transition-all group hover:scale-105">
              <div className="flex items-center justify-between mb-2">
                <div className="relative">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                  <div className="absolute -inset-2 bg-green-400/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="text-xs text-gray-400 font-medium">FINAL REFERRALS</span>
              </div>
             <p className="text-3xl font-bold text-green-400">{animatedStats.referrals}</p>
              <p className="text-sm text-gray-400 mt-1">Badges claimed</p>
            </div>
            
            <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-700/50 backdrop-blur-sm hover:border-blue-500/30 transition-all group hover:scale-105">
              <div className="flex items-center justify-between mb-2">
                <div className="relative">
                  <Gift className="w-8 h-8 text-blue-400" />
                  <div className="absolute -inset-2 bg-blue-400/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="text-xs text-gray-400 font-medium">DROPS EARNED</span>
              </div>
              <p className="text-3xl font-bold text-blue-400">{animatedStats.drops}</p>
              <p className="text-sm text-gray-400 mt-1">Total collected</p>
            </div>
            
            <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-700/50 backdrop-blur-sm hover:border-white/30 transition-all group hover:scale-105">
              <div className="flex items-center justify-between mb-2">
                <div className="relative">
                  <Award className="w-8 h-8 text-white" />
                  <div className="absolute -inset-2 bg-white/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="text-xs text-gray-400 font-medium">BADGE STATUS</span>
              </div>
              <p className="text-xl font-bold text-green-400">Active</p>
              <p className="text-sm text-gray-400 mt-1">Early Adopter</p>
            </div>
          </div>
          
        
          
          {/* Drops Collection - Enhanced */}
          <div className="bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-800">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold">Your Drop Collection</h2>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Gift className="w-4 h-4" />
                Total: {dashboardData?.drops?.total || 0} drops
              </div>
            </div>
            
            {/* Drop Cards with enhanced animations */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
  {['bronze', 'gold', 'platinum'].map((tier) => {
    const dropDisplay = getDropDisplay(tier);
    const count = dashboardData?.drops?.[tier] || 0;
    
    return (
      <div 
        key={tier}
        className={`relative group cursor-pointer transition-all duration-500 ${
          hoveredDrop === tier ? 'transform -translate-y-3 scale-105' : ''
        }`}
        onMouseEnter={() => setHoveredDrop(tier)}
        onMouseLeave={() => setHoveredDrop(null)}
      >
        <div className={`${dropDisplay.bgColor} rounded-2xl p-6 border ${dropDisplay.border} backdrop-blur-sm overflow-hidden relative`}>
          {/* Enhanced Animated Glow */}
          <div className={`absolute inset-0 bg-gradient-to-br ${dropDisplay.glow} rounded-2xl blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />
          
          {/* Particle effects */}
          <div className="absolute inset-0 overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="absolute top-2 left-2 w-1 h-1 bg-white rounded-full animate-twinkle" />
            <div className="absolute bottom-4 right-3 w-0.5 h-0.5 bg-white rounded-full animate-twinkle-delayed" />
            <div className="absolute top-1/2 left-1/4 w-1 h-1 bg-white rounded-full animate-twinkle" />
          </div>
          
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-white rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-white rounded-full blur-3xl" />
          </div>
          
          {/* Content */}
          <div className="relative z-10">
            <div className={`w-20 h-20 mx-auto mb-4 ${dropDisplay.animation} group-hover:scale-110 transition-transform duration-300`}>
              <img 
                src={dropDisplay.image} 
                alt={`${tier} drop`}
                className="w-full h-full object-contain drop-shadow-2xl"
              />
            </div>
            
            <h3 className={`text-xl font-bold capitalize mb-1 text-center ${dropDisplay.textColor}`}>
              {tier}
            </h3>
            
            <p className="text-4xl font-bold text-white text-center mb-3 group-hover:scale-110 transition-transform">
              {count}
            </p>
            
            <p className="text-xs text-gray-500 text-center">{dropDisplay.description}</p>
          </div>
        </div>
      </div>
    );
  })}
</div>
            
            {/* Recent Activity */}
{dashboardData?.drops?.recent?.length > 0 && (
  <div className="bg-black/40 rounded-2xl p-6">
    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
      <Clock className="w-5 h-5 text-gray-400" />
      Your Earned Drops
    </h3>
    <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
      {dashboardData.drops.recent.slice(0, 10).map((drop, index) => {
        const dropDisplay = getDropDisplay(drop.drop_tier);
        
        return (
          <div 
            key={index} 
            className="bg-gray-800/50 rounded-xl p-4 flex items-center justify-between group hover:bg-gray-800/70 transition-all duration-300 border border-gray-700/50 hover:border-gray-600/50"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 group-hover:scale-110 transition-transform">
                <img 
                  src={dropDisplay.image} 
                  alt={`${drop.drop_tier} drop`}
                  className="w-full h-full object-contain drop-shadow-lg"
                />
              </div>
              <div>
                <p className="font-semibold">
                  <span className={`capitalize ${dropDisplay.textColor}`}>{drop.drop_tier} Drop</span>
                  {index === 0 && <span className="text-xs ml-2 px-2 py-1 bg-green-500/20 text-green-400 rounded-full">LATEST</span>}
                </p>
                <p className="text-sm text-gray-400">
                  From: {maskEmail(drop.earned_from_email)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">
                {new Date(drop.earned_at).toLocaleDateString()}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(drop.earned_at).toLocaleTimeString()}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  </div>
)}
          </div>
          
          {/* NFT Launch Notice - Enhanced */}
          <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 rounded-3xl p-8 border border-purple-600/30 backdrop-blur-sm relative overflow-hidden group hover:border-purple-500/40 transition-all">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-blue-600/10 blur-3xl group-hover:from-purple-600/20 group-hover:to-blue-600/20 transition-all" />
            
            {/* Animated background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl animate-pulse-delayed" />
            
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-8 h-8 text-white animate-pulse" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                    What's Next: Testnet & Origin NFT
                  </h3>
                  <p className="text-gray-300 mb-4">
                    Your journey as an Early Adopter continues. Get ready for exclusive testnet access where your 
                    drops will unlock special abilities. The Origin NFT will immortalize your early support on-chain.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <div className="px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all">
                      <p className="text-xs text-gray-400">Your Drops</p>
                      <p className="font-bold">{dashboardData?.drops?.total || 0} Total</p>
                    </div>
                    <div className="px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all">
                      <p className="text-xs text-gray-400">Testnet Access</p>
                      <p className="font-bold text-green-400">Priority</p>
                    </div>
                    <div className="px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all">
                      <p className="text-xs text-gray-400">Badge Status</p>
                      <p className="font-bold text-purple-400">Early Adopter</p>
                    </div>
                    <div className="px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all">
                      <p className="text-xs text-gray-400">Total REP</p>
                      <p className="font-bold text-pink-400">{dashboardData?.user?.total_rep || 0}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.3);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        
        @keyframes float-particle {
          0% { transform: translate(0, 0) scale(0); opacity: 1; }
          50% { transform: translate(30px, -30px) scale(1); opacity: 0.5; }
          100% { transform: translate(50px, -50px) scale(0); opacity: 0; }
        }
        
        @keyframes float-particle-delayed {
          0% { transform: translate(0, 0) scale(0); opacity: 1; }
          50% { transform: translate(-20px, -40px) scale(1); opacity: 0.5; }
          100% { transform: translate(-40px, -60px) scale(0); opacity: 0; }
        }
        
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        
        @keyframes twinkle {
          0%, 100% { opacity: 0; transform: scale(0); }
          50% { opacity: 1; transform: scale(1); }
        }
        
        @keyframes twinkle-delayed {
          0%, 100% { opacity: 0; transform: scale(0); }
          25%, 75% { opacity: 1; transform: scale(1); }
        }
        
        @keyframes pulse-delayed {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-float-delayed {
          animation: float-delayed 8s ease-in-out infinite;
        }
        
        .animate-float-particle {
          animation: float-particle 4s ease-out infinite;
        }
        
        .animate-float-particle-delayed {
          animation: float-particle-delayed 5s ease-out infinite 1s;
        }
        
        .animate-shimmer {
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);
          background-size: 200% 100%;
          animation: shimmer 3s linear infinite;
        }
        
        .animate-twinkle {
          animation: twinkle 3s ease-in-out infinite;
        }
        
        .animate-twinkle-delayed {
          animation: twinkle-delayed 4s ease-in-out infinite;
        }
        
        .animate-pulse-delayed {
          animation: pulse-delayed 3s ease-in-out infinite 0.5s;
        }
      `}</style>
    </div>
  );
};

export default UserDashboard;