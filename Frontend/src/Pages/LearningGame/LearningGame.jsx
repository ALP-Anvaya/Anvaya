// File: src/Pages/TestGame/LearningGame.jsx

import React, { useState } from 'react';
import ThemeSelection from './components/ThemeSelection';
import AgeSelection from './components/AgeSelection';
import GamePlay from './components/GamePlay';
import ResultPage from './components/ResultPage';
import LevelComplete from './components/LevelComplete';
import { validateGameState } from './utils/gameUtils';
import './LearningGame.css'; // Scoped styling specific to LearningGame

/**
 * Main LearningGame component that controls the full game flow:
 * 1. Theme selection → 2. Age selection → 3. GamePlay → 4. LevelComplete/ResultPage
 */
const LearningGame = () => {
  // Global state for the game, managing navigation and data
  const [gameState, setGameState] = useState({
    currentScreen: 'themes',        // Active screen (themes, ages, game, levelComplete, results)
    selectedTheme: null,            // Index of selected theme
    selectedAge: null,              // Age group selected
    gameResults: null,              // Final results object
    wrongAnswers: []                // Accumulated list of wrong answers
  });

  // Handles when a theme is selected and moves to age selection
  const handleThemeSelect = (themeIndex) => {
    setGameState(prev => ({
      ...prev,
      selectedTheme: themeIndex,
      currentScreen: 'ages'
    }));
  };

  // Handles when an age is selected and starts the game
  const handleAgeSelect = (age) => {
    setGameState(prev => ({
      ...prev,
      selectedAge: age,
      currentScreen: 'game',
      wrongAnswers: [] // Reset wrong answers for a new game session
    }));
  };

  // Called when a level is completed
  const handleLevelComplete = (levelData) => {
    setGameState(prev => ({
      ...prev,
      currentScreen: 'levelComplete',
      gameResults: levelData.results,
      // Merge new wrong answers from this level with previous ones
      wrongAnswers: [...prev.wrongAnswers, ...levelData.wrongAnswers]
    }));
  };

  // Continues to next level from level complete screen
  const handleContinueToNextLevel = () => {
    setGameState(prev => ({
      ...prev,
      currentScreen: 'game'
    }));
  };

  // Called when the game is fully complete (all levels done)
  const handleGameComplete = (results) => {
    setGameState(prev => ({
      ...prev,
      gameResults: results,
      currentScreen: 'results',
      // Use latest wrong answers if provided, otherwise keep existing
      wrongAnswers: results.wrongAnswers || prev.wrongAnswers
    }));
  };

  // Resets the game back to the theme selection screen
  const handleRestart = () => {
    setGameState({
      currentScreen: 'themes',
      selectedTheme: null,
      selectedAge: null,
      gameResults: null,
      wrongAnswers: []
    });
  };

  /**
   * Determines which screen to render based on the current state
   */
  const renderCurrentScreen = () => {
    if (!validateGameState(gameState)) {
      console.error('Invalid game state detected');
      return <ThemeSelection onThemeSelect={handleThemeSelect} />;
    }

    switch (gameState.currentScreen) {
      case 'themes':
        return <ThemeSelection onThemeSelect={handleThemeSelect} />;

      case 'ages':
        return (
          <AgeSelection
            theme={gameState.selectedTheme}
            onAgeSelect={handleAgeSelect}
            onBack={() =>
              setGameState(prev => ({ ...prev, currentScreen: 'themes' }))
            }
          />
        );

      case 'game':
        return (
          <GamePlay
            age={gameState.selectedAge}
            onLevelComplete={handleLevelComplete}
            onGameComplete={handleGameComplete}
            onBack={() =>
              setGameState(prev => ({ ...prev, currentScreen: 'ages' }))
            }
            existingWrongAnswers={gameState.wrongAnswers}
          />
        );

      case 'levelComplete':
        return (
          <LevelComplete
            results={gameState.gameResults}
            onContinue={handleContinueToNextLevel}
            onFinish={() =>
              setGameState(prev => ({
                ...prev,
                currentScreen: 'results',
                // Forward wrong answers into results for full review
                gameResults: {
                  ...prev.gameResults,
                  wrongAnswers: prev.wrongAnswers
                }
              }))
            }
          />
        );

      case 'results':
        return (
          <ResultPage
            results={gameState.gameResults}
            age={gameState.selectedAge}
            wrongAnswers={gameState.wrongAnswers}
            onRestart={handleRestart}
          />
        );

      // Fallback to theme selection in case of unknown screen value
      default:
        return <ThemeSelection onThemeSelect={handleThemeSelect} />;
    }
  };

  // Render the current screen inside a wrapper
  return <div className="learning-game-wrapper app-container">{renderCurrentScreen()}</div>;
};

export default LearningGame;
