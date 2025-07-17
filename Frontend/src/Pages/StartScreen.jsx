// 📁 src/pages/StartScreen.jsx
import React from 'react';

function StartScreen({ onStart }) {
  // 🔐 Get user ID from local storage to ensure user is logged in
  const userId = localStorage.getItem('userId');

  // 🚀 Handle Start button click
  const handleStartClick = () => {
    // ❗ Check if user ID exists
    if (!userId) {
      alert('❌ No user ID found. Please log in first.');
      return;
    }

    // ✅ Call the onStart prop to begin the game
    onStart();
  };

  return (
    <div className="screen start-screen">
      {/* 🧩 Title */}
      <h1>🌟 Word Scramble Adventure 🌟</h1>

      {/* 📋 Game Info */}
      <p>
        🎯 Each game has <strong>10 random questions</strong>!
      </p>

      {/* ▶️ Start Button */}
      <button className="start-button" onClick={handleStartClick}>
        🚀 Start Game
      </button>
    </div>
  );
}

export default StartScreen;
