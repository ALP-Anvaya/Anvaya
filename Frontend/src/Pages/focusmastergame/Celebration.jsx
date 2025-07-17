import React, { useEffect, useState } from 'react';
import { Star, Heart, Sparkles } from 'lucide-react';

/**
 * 🎉 Celebration Component
 * 
 * Displays a festive overlay with animated confetti and icons 
 * based on the celebration `type` ("success" or "encouragement").
 * 
 * Props:
 * - message (string): The congratulatory or encouraging message to display.
 * - type (string): "success" (green/gold-themed) or any other (encouragement - pink/blue/orange).
 */

const Celebration = ({ message, type }) => {
  const [confetti, setConfetti] = useState([]); // 🎊 Confetti data for rendering

  useEffect(() => {
    // 🎨 Generate an array of confetti pieces with random positions, colors, durations
    const pieces = [];
    for (let i = 0; i < 50; i++) {
      pieces.push({
        id: i,
        left: Math.random() * 100, // 🧭 Horizontal start position (%)
        delay: Math.random() * 2, // ⏱️ Random delay before animation starts
        duration: 2 + Math.random() * 2, // 🕓 Duration of the fall
        color: type === 'success'
          ? ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'][Math.floor(Math.random() * 5)]
          : ['#FF9F43', '#FF6B6B', '#74B9FF', '#FD79A8'][Math.floor(Math.random() * 4)]
      });
    }
    setConfetti(pieces); // 🎉 Set confetti state once generated
  }, [type]);

  return (
    <div className={`celebration-overlay ${type}`}> {/* 🌈 Main overlay container */}
      <div className="celebration-content"> {/* 📦 Central message block */}
        
        {/* 🏅 Main Icon (Star for success, Heart for encouragement) */}
        <div className="celebration-icon">
          {type === 'success' ? (
            <Star size={64} className="success-icon" />
          ) : (
            <Heart size={64} className="encouragement-icon" />
          )}
        </div>

        {/* 💬 Display the custom message */}
        <h2 className="celebration-message">{message}</h2>

        {/* ✨ Extra sparkle icons for decorative effects */}
        <div className="celebration-sparkles">
          <Sparkles size={32} className="sparkle-1" />
          <Sparkles size={24} className="sparkle-2" />
          <Sparkles size={28} className="sparkle-3" />
        </div>
      </div>

      {/* 🎊 Confetti visual falling pieces */}
      <div className="confetti-container">
        {confetti.map((piece) => (
          <div
            key={piece.id}
            className="confetti-piece"
            style={{
              left: `${piece.left}%`,
              backgroundColor: piece.color,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default Celebration;
