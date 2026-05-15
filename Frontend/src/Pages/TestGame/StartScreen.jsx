import React, { useState } from 'react';

function StartScreen({ onStart }) {
  const [difficulty] = useState('easy');

  const handleStartClick = () => {
    onStart(difficulty);
  };

  return (
    <div className="screen start-screen">
      <h1>🌟 Word Scramble Adventure 🌟</h1>

      <button className="start-button" onClick={handleStartClick}>
        Start Game
      </button>
    </div>
  );
}

export default StartScreen;
