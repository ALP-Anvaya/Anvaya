import React from 'react';
import { Trophy, ArrowRight, Flag } from 'lucide-react';
import { playSound } from '../utils/gameUtils';

const LevelComplete = ({ results, onContinue, onFinish }) => {
  const isLastLevel = results.currentLevel >= 5;

  React.useEffect(() => {
    // Play level complete sound
    playSound('levelComplete');
  }, []);

  return (
    <div className="level-complete-container">
      {/* Animated Background */}
      <div className="level-complete-bg">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="level-complete-star"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          >
            ⭐
          </div>
        ))}
      </div>

      {/* Level Complete Card */}
      <div className="level-complete-card">
        <Trophy size={100} className="level-complete-icon" />
        
        <h1 className="level-complete-title">
          🎉 Level {results.currentLevel-1} Complete! 🎉
        </h1>
        
        <div className="level-complete-stats">
          <div className="level-complete-stats-grid">
            <div>
              <div className="level-complete-stat-value">{results.levelScore} pts</div>
              <div className="level-complete-stat-label">Level Score</div>
            </div>
            <div>
              <div className="level-complete-stat-value">{results.levelCorrect}/5</div>
              <div className="level-complete-stat-label">Correct Answers</div>
            </div>
          </div>
        </div>

        {isLastLevel ? (
          <div>
            <p className="level-complete-title" style={{ fontSize: '1.25rem', marginBottom: '24px' }}>
              🏆 Congratulations! You've completed all levels! 🏆
            </p>
            <button
              onClick={onFinish}
              className="level-complete-button level-complete-button-success"
              style={{ width: '100%' }}
            >
              <Flag size={24} />
              <span>View Final Results</span>
            </button>
          </div>
        ) : (
          <div>
            <p className="level-complete-title" style={{ fontSize: '1.25rem', marginBottom: '24px' }}>
              Ready for Level {results.currentLevel + 1}?
            </p>
            
            <div className="level-complete-buttons">
              <button
                onClick={onContinue}
                className="level-complete-button level-complete-button-primary"
              >
                <ArrowRight size={24} />
                <span>Continue to Level {results.currentLevel + 1}</span>
              </button>
              
              <button
                onClick={onFinish}
                className="level-complete-button level-complete-button-secondary"
              >
                <Flag size={20} />
                <span>Finish Game</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LevelComplete;