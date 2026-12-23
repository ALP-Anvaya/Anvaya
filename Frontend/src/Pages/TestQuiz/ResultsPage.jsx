import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ResultsPage.css';
import PersonalizedFeedback from '../../components/PersonalizedFeedback';

const ResultsPage = () => {
  // Get data passed from previous page (name, score, total time, average time)
  const { state } = useLocation();
  const navigate = useNavigate();
  const hasSaved = useRef(false); // ✅ Used to prevent saving result multiple times

  // Destructure state values with default fallback
  const { name = 'Player', score, totalTime, avgTime } = state || {
    name: 'Player',
    score: 0,
    totalTime: 0,
    avgTime: 0,
  };

  const [showAnimation, setShowAnimation] = useState(false); // 🎉 Controls animation on result screen

  // ⏱️ Helper function to format milliseconds into readable time
  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
  };

  // 🔊 Play a celebratory sound using Web Audio API
  const playCelebrationSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99, 1046.50]; // Frequencies for sound notes

      notes.forEach((freq, index) => {
        setTimeout(() => {
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
          oscillator.type = 'sine';
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.5);
        }, index * 200);
      });
    } catch (error) {
      console.log('Audio not supported');
    }
  };

  // 🧠 Run once on page load
  useEffect(() => {
    setShowAnimation(true);
    playCelebrationSound();

    const student_id = localStorage.getItem('userId');
    if (!student_id || hasSaved.current) return;

    hasSaved.current = true; // ✅ Prevent saving again on re-render

    // 📤 Send quiz result to backend
    axios.post(`${process.env.REACT_APP_API_URL}/api/result/quiz`, {
      student_id,
      quizName: 'Number Adventure',
      score,
      timeTaken: Math.floor(totalTime / 1000), // convert ms to seconds
    }).catch((err) => {
      console.error('❌ Error saving quiz result:', err);
    });
  }, [score, totalTime]);

  // 🎯 Visual stats rendering
  const isHighScore = score >= 60;
  const percentage = Math.min(score, 100);
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={`results-page ${isHighScore ? 'high-score' : 'low-score'}`}>
      {/* 🎊 Confetti animation */}
      <div className="confetti-container">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="confetti"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              backgroundColor: `hsl(${Math.random() * 360}, 70%, 60%)`
            }}
          ></div>
        ))}
      </div>

      {/* 🎉 Result section with animation */}
      <div className={`results-container ${showAnimation ? 'animate' : ''}`}>
        <div className="results-header">
          <h1 className="results-title">
            {isHighScore ? '🏆 Fantastic Work!' : '💪 Great Effort!'}
          </h1>
          <p className="player-name">Well done, {name}!</p>
        </div>

        {/* 🎯 Circular progress indicator */}
        <div className="score-circle">
          <div className="score-display">
            <span className="score-number">{score}</span>
            <span className="score-total">/ 100</span>
          </div>
          <svg className="score-ring" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
            {/* 🟤 Background circle */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="10"
              fill="none"
            />
            {/* 🟢 Score progress arc */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke={isHighScore ? "#4ade80" : "#f59e0b"}
              strokeWidth="10"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="score-progress"
              style={{
                transition: 'stroke-dashoffset 1s ease-out',
                transform: 'rotate(-90deg)',
                transformOrigin: 'center',
              }}
            />
          </svg>
        </div>

        {/* 📊 Statistics */}
        <div className="stats-container">
          <div className="stat-item">
            <span className="stat-emoji">⏱️</span>
            <div className="stat-info">
              <p className="stat-label">Total Time</p>
              <p className="stat-value">{formatTime(totalTime)}</p>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-emoji">⚡</span>
            <div className="stat-info">
              <p className="stat-label">Average per Question</p>
              <p className="stat-value">{formatTime(avgTime)}</p>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-emoji">📊</span>
            <div className="stat-info">
              <p className="stat-label">Accuracy</p>
              <p className="stat-value">{score}%</p>
            </div>
          </div>
        </div>

        {/* 📣 Motivational messages based on score */}
        <div className="message-container">
          {isHighScore ? (
            <div className="success-message">
              <h2>🌟 Outstanding Performance! 🌟</h2>
              <p>You're a math superstar! Your hard work and dedication really paid off. Keep up the amazing work!</p>
              <div className="badges">
                <span className="badge">🏅 Math Genius</span>
                <span className="badge">⭐ Quick Thinker</span>
                <span className="badge">🎯 Accuracy Expert</span>
              </div>
            </div>
          ) : (
            <div className="encouragement-message">
              <h2>🚀 You're on the Right Track! 🚀</h2>
              <p>Every math expert started just like you! Practice makes perfect, and you're getting better with each try. Never give up - you've got this!</p>
              <div className="tips">
                <p><strong>💡 Pro Tips:</strong></p>
                <ul>
                  <li>Take your time to read each question carefully</li>
                  <li>Practice a little bit every day</li>
                  <li>Don't worry about mistakes - they help you learn!</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        <PersonalizedFeedback percentage={percentage} />

        {/* 🔘 Action buttons */}
        <div className="action-buttons">
          <button className="restart-button" onClick={() => navigate('/quiz2/start')}>
            🔄 Try Again
          </button>
          <button className="new-quiz-button" onClick={() => navigate('/quiz2')}>
            👤 Play Again 
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
