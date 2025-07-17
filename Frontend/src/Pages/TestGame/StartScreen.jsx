import React, { useState } from 'react';

/**
 * StartScreen component for the Word Scramble Game.
 * Displays an introduction and a Start Game button.
 * Allows optional difficulty selection if needed in future.
 */
function StartScreen({ onStart }) {
  // State to store selected difficulty level (default is 'easy')
  const [difficulty, setDifficulty] = useState('easy');

  // Handler when the Start Game button is clicked
  const handleStartClick = () => {
    onStart(difficulty); // Pass the selected difficulty to the parent
  };

  return (
    <div className="screen start-screen">
      {/* Game Title */}
      <h1>🌟 Word Scramble Adventure 🌟</h1>


      {/* Start Button */}
      <button className="start-button" onClick={handleStartClick}>
        Start Game
      </button>
    </div>
  );
}

export default StartScreen;
