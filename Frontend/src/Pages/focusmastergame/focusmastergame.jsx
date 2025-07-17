import React, { useState } from 'react';
import DyslexiaQuiz from './DyslexiaQuiz';
import ADHDQuiz from './ADHDQuiz';
import VisualQuiz from './VisualQuiz';
import QuizResults from './QuizResults';
import './FocusMasterGame.css'; // 🎨 Optional styling file

const FocusMasterGame = () => {
  // 🔄 Tracks which quiz is currently shown (home, dyslexia, adhd, visual, or results)
  const [currentQuiz, setCurrentQuiz] = useState('home');

  // 📊 Stores results from all quizzes
  const [allResults, setAllResults] = useState({
    dyslexia: null,
    adhd: null,
    visual: null,
  });

  // ✅ Called when a quiz completes
  const handleQuizComplete = (quizType, results) => {
    setAllResults(prev => ({
      ...prev,
      [quizType]: results,
    }));
    setCurrentQuiz('results'); // ➡️ Move to results page
  };

  // 🔁 Reset all quizzes and go back to home screen
  const resetAllQuizzes = () => {
    setAllResults({
      dyslexia: null,
      adhd: null,
      visual: null,
    });
    setCurrentQuiz('home');
  };

  // 🏠 Home screen with quiz selection cards
  const renderHome = () => (
    <div className="home-container">
      <div className="header">
        <h1 className="main-title">✨ Super Learning Adventure ✨</h1>
        <p className="subtitle">Choose your fun learning quiz!</p>
      </div>

      <div className="quiz-cards">
        {/* 🔡 Dyslexia (Word Builder) card */}
        <div className="quiz-card dyslexia-card" onClick={() => setCurrentQuiz('dyslexia')}>
          <div className="card-icon">🧠</div>
          <h3>Word Builder</h3>
          <p>Arrange jumbled letters to make words!</p>
          <div className="card-stats">
            <span>🌟 30 Fun Words</span>
            <span>📚 3 Levels</span>
          </div>
        </div>

        {/* 🔊 ADHD (Sound Detective) card */}
        <div className="quiz-card adhd-card" onClick={() => setCurrentQuiz('adhd')}>
          <div className="card-icon">🔊</div>
          <h3>Sound Detective</h3>
          <p>Listen carefully and find the right answer!</p>
          <div className="card-stats">
            <span>🎵 30 Sounds</span>
            <span>🎯 Focus Fun</span>
          </div>
        </div>

        {/* 👁️ Visual (Picture Explorer) card */}
        <div className="quiz-card visual-card" onClick={() => setCurrentQuiz('visual')}>
          <div className="card-icon">👁️</div>
          <h3>Picture Explorer</h3>
          <p>Look at pictures and choose the best answer!</p>
          <div className="card-stats">
            <span>🖼️ 30 Pictures</span>
            <span>👀 Visual Fun</span>
          </div>
        </div>
      </div>
    </div>
  );

  // 🔁 Main render logic based on currentQuiz state
  return (
    <div className="focus-master-wrapper">
      {currentQuiz === 'home' && renderHome()}

      {currentQuiz === 'dyslexia' && (
        <DyslexiaQuiz onComplete={results => handleQuizComplete('dyslexia', results)} />
      )}

      {currentQuiz === 'adhd' && (
        <ADHDQuiz onComplete={results => handleQuizComplete('adhd', results)} />
      )}

      {currentQuiz === 'visual' && (
        <VisualQuiz onComplete={results => handleQuizComplete('visual', results)} />
      )}

      {currentQuiz === 'results' && (
        <QuizResults results={allResults} onRestart={resetAllQuizzes} />
      )}
    </div>
  );
};

export default FocusMasterGame;
