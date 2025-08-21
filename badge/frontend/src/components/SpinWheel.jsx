import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, X, Zap, Trophy, Star } from 'lucide-react';

const SpinWheel = ({ email, onClose, onSpinComplete }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasSpun, setHasSpun] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [spinResult, setSpinResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showOdds, setShowOdds] = useState(false);
  
  const API_URL = 'http://127.0.0.1:8000';
  
  // Wheel segments with REP values and odds
  const segments = [
    { value: 0, label: "Try Again", color: "#1f2937", odds: 15 },
    { value: 10, label: "10 REP", color: "#CD7F32", odds: 20 },
    { value: 25, label: "25 REP", color: "#CD7F32", odds: 18 },
    { value: 50, label: "50 REP", color: "#CD7F32", odds: 15 },
    { value: 100, label: "100 REP", color: "#FFD700", odds: 12 },
    { value: 250, label: "250 REP", color: "#FFD700", odds: 8 },
    { value: 500, label: "500 REP", color: "#E5E4E2", odds: 7 },
    { value: 750, label: "750 REP", color: "#E5E4E2", odds: 4 },
    { value: 1000, label: "1000 REP", color: "#9333ea", odds: 1 },
  ];

  // Calculate total odds
  const totalOdds = segments.reduce((sum, seg) => sum + seg.odds, 0);
  
  useEffect(() => {
    checkSpinStatus();
  }, [email]);
  
  const checkSpinStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/api/wheel/status/${encodeURIComponent(email)}`);
      const data = await response.json();
      
      if (data.has_spun) {
        setHasSpun(true);
        setSpinResult(data.spin_data);
        setShowResult(true);
      }
    } catch (error) {
      console.error('Error checking spin status:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSpin = async () => {
    if (isSpinning || hasSpun) return;
    
    setIsSpinning(true);
    
    try {
      const response = await fetch(`${API_URL}/api/wheel/spin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        // Find the winning segment index
        const segmentIndex = segments.findIndex(s => s.value === data.rep_earned);
        
        if (segmentIndex === -1) {
          console.error('Invalid REP value returned:', data.rep_earned);
          setIsSpinning(false);
          return;
        }
        
        // Calculate degrees per segment (equal size)
        const degreesPerSegment = 360 / segments.length;
        
        // Calculate the angle to the CENTER of the winning segment
        // Since the wheel starts at top (0 degrees) and goes clockwise
        const segmentCenterAngle = segmentIndex * degreesPerSegment + degreesPerSegment / 2;
        
        // We want the pointer (at top) to point to this segment
        // So we need to rotate the wheel so the segment is at the top
        // The pointer is at 0 degrees (top), so we need to rotate opposite
        const targetRotation = 360 - segmentCenterAngle;
        
        // Add multiple full rotations for effect
        const spins = 5 + Math.random() * 2; // 5-7 full rotations
        const totalRotation = spins * 360 + targetRotation;
        
        // Apply rotation from current position
        setRotation(prevRotation => prevRotation + totalRotation);
        setSpinResult(data);
        
        // Show result after spin animation
        setTimeout(() => {
          setIsSpinning(false);
          setShowResult(true);
          setHasSpun(true);
          if (onSpinComplete) {
            onSpinComplete(data);
          }
        }, 4000);
      }
    } catch (error) {
      console.error('Error spinning wheel:', error);
      setIsSpinning(false);
    }
  };

  // Create SVG path for each segment
  const createPath = (index, totalSegments) => {
    const angle = 360 / totalSegments;
    const startAngle = index * angle - 90; // Start from top
    const endAngle = startAngle + angle;
    
    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (endAngle * Math.PI) / 180;
    
    const x1 = 150 + 150 * Math.cos(startAngleRad);
    const y1 = 150 + 150 * Math.sin(startAngleRad);
    const x2 = 150 + 150 * Math.cos(endAngleRad);
    const y2 = 150 + 150 * Math.sin(endAngleRad);
    
    return `M 150 150 L ${x1} ${y1} A 150 150 0 0 1 ${x2} ${y2} Z`;
  };

  // Calculate text position
  const getTextPosition = (index, totalSegments) => {
    const angle = 360 / totalSegments;
    const midAngle = (index * angle + angle / 2 - 90) * Math.PI / 180;
    const textRadius = 100;
    
    return {
      x: 150 + textRadius * Math.cos(midAngle),
      y: 150 + textRadius * Math.sin(midAngle)
    };
  };
  
  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }
  
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900/95 border border-purple-500/30 rounded-3xl p-8 max-w-2xl w-full relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold mb-2 flex items-center justify-center gap-3">
            <Sparkles className="w-8 h-8 text-purple-400" />
            Spin for REP
            <Sparkles className="w-8 h-8 text-purple-400" />
          </h2>
          <p className="text-gray-400">
            {hasSpun ? "You've already spun the wheel!" : "One spin per badge holder - make it count!"}
          </p>
        </div>
        
        <div className="relative mx-auto w-80 h-80 mb-8">
          {/* Wheel Shadow */}
          <div className="absolute inset-4 bg-purple-600/20 rounded-full blur-xl" />
          
          {/* Wheel Container */}
          <div className="relative w-full h-full">
            {/* SVG Wheel */}
            <svg
              className="w-full h-full transition-transform duration-[4000ms] ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
              viewBox="0 0 300 300"
            >
              {segments.map((segment, index) => {
                const textPos = getTextPosition(index, segments.length);
                return (
                  <g key={index}>
                    {/* Segment */}
                    <path
                      d={createPath(index, segments.length)}
                      fill={segment.color}
                      stroke="#000"
                      strokeWidth="2"
                      className="hover:brightness-110 transition-all cursor-pointer"
                    />
                    {/* Text */}
                    <text
                      x={textPos.x}
                      y={textPos.y}
                      fill="white"
                      fontSize="14"
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      style={{ pointerEvents: 'none' }}
                    >
                      {segment.label}
                    </text>
                  </g>
                );
              })}
              
              {/* Center circle */}
              <circle cx="150" cy="150" r="40" fill="#1f2937" stroke="#4b5563" strokeWidth="3" />
              <text 
                x="150" 
                y="150" 
                fill="white" 
                fontSize="20" 
                fontWeight="bold" 
                textAnchor="middle" 
                dominantBaseline="middle"
              >
                REP
              </text>
            </svg>
            
            {/* Pointer - at top pointing down */}
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20">
              <div className="relative">
                <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[35px] border-t-purple-500 drop-shadow-2xl" />
                <div className="absolute top-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[28px] border-t-purple-400" />
              </div>
            </div>
          </div>
        </div>
        
        {/* Spin Button or Result */}
        {!showResult ? (
          <button
            onClick={handleSpin}
            disabled={isSpinning || hasSpun}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3 ${
              isSpinning || hasSpun
                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25'
            }`}
          >
            {isSpinning ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Spinning...
              </>
            ) : hasSpun ? (
              'Already Spun'
            ) : (
              <>
                <Zap className="w-6 h-6" />
                Spin the Wheel!
                <Zap className="w-6 h-6" />
              </>
            )}
          </button>
        ) : (
          <div className="text-center bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-6">
            {spinResult?.rep_earned > 0 ? (
              <div>
                <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4 animate-bounce" />
                <h3 className="text-2xl font-bold mb-2 text-white">Congratulations!</h3>
                <p className="text-5xl font-bold text-white mb-3">{spinResult.rep_earned} REP</p>
                <p className="text-gray-200 text-sm">
                  Your REP has been added to your account and will be claimable when the Origin NFT launches.
                </p>
              </div>
            ) : (
              <div>
                <div className="text-6xl mb-4">😅</div>
                <h3 className="text-2xl font-bold mb-2 text-white">Better Luck Next Time!</h3>
                <p className="text-gray-200">
                  You didn't win REP this time, but you're still an Early Adopter with all your collected drops!
                </p>
              </div>
            )}
          </div>
        )}
        
        {/* Odds Display */}
        <div className="mt-6 text-center">
          <button
            onClick={() => setShowOdds(!showOdds)}
            className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
          >
            {showOdds ? 'Hide' : 'View'} Odds
          </button>
          {showOdds && (
            <div className="mt-4 bg-black/40 rounded-xl p-4">
              <p className="text-xs text-gray-400 mb-3">Spin Probabilities:</p>
              <div className="grid grid-cols-3 gap-3 text-xs">
                {segments.map((seg) => (
                  <div key={seg.value} className="flex items-center justify-between bg-gray-800/50 rounded px-2 py-1">
                    <span 
                      className="font-medium"
                      style={{ 
                        color: seg.value === 0 ? '#9CA3AF' : 
                               seg.value === 1000 ? '#A855F7' :
                               seg.value >= 500 ? '#E5E4E2' : 
                               seg.value >= 100 ? '#FFD700' : 
                               '#CD7F32' 
                      }}
                    >
                      {seg.label}
                    </span>
                    <span className="text-gray-400 ml-2">
                      {((seg.odds / totalOdds) * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SpinWheel;