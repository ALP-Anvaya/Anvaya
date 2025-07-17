import React from 'react';
import { RefreshCw, PartyPopper, Home } from 'lucide-react'; // 🎨 Icons for UI buttons
import { useNavigate } from 'react-router-dom'; // 🚦 For route navigation
import "./quizresults.css"; // 🎨 Custom styling for result screen

const QuizResults = ({ onRestart }) => {
  const navigate = useNavigate(); // 🔄 React Router hook to programmatically navigate

  // 🏠 Go back to student dashboard
  const goToDashboard = () => {
    navigate('/student-dashboard'); // 🔁 Update path as per your routing
  };

  return (
    <div className="game-results-container">
      <div className="game-results-message">
        <PartyPopper size={48} color="#f59e0b" />
        
        <h1>Hey Champ! 🎉</h1>
        <p>You've completed this learning adventure like a true superstar! 🚀</p>
        <p>Would you like to play again and learn even more while having fun? 😄</p>

        {/* 🎮 Action Buttons */}
        <div className="result-buttons">
          {/* 🔁 Restart quiz */}
          <button className="restart-btn" onClick={onRestart}>
            <RefreshCw size={20} />
            &nbsp;Play Again
          </button>

          {/* 🏠 Go to dashboard */}
          <button className="dashboard-btn" onClick={goToDashboard}>
            <Home size={20} />
            &nbsp;Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizResults;
