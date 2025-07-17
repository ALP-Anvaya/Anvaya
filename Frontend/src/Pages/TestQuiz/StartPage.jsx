// 📁 src/Pages/TestQuiz/StartPage.jsx

// Import React Router hook for navigation
import { useNavigate } from 'react-router-dom';
import './StartPage.css';

const StartPage = () => {
  const navigate = useNavigate(); // Hook to programmatically navigate between routes

  // 🚀 Function called when the "Start" button is clicked
  const handleStart = (e) => {
    e.preventDefault(); // Prevent form default submission
    // ✅ Navigate to quiz start page and pass dummy user data (can be replaced later with real input)
    navigate('/quiz2/start', {
      state: { name: 'Player', age: 10 }
    });
  };

  return (
    <div className="start-page">
      <div className="start-container">

        {/* 🎯 Main Title Section */}
        <div className="title-section">
          <h1 className="start-main-title">🧮 Math Quiz Adventure! 🎯</h1>
          <p className="start-subtitle">Test your math skills and have fun learning!</p>
        </div>

        {/* 🚀 Start Button Form */}
        <form className="form-section" onSubmit={handleStart}>
          <button type="submit" className="start-button active">
            🚀 Start Quiz Adventure! 🚀
          </button>
        </form>

        {/* ℹ️ Info Section with features */}
        <div className="info-section">
          <div className="info-card">
            <span className="emoji">📝</span>
            <p>10 fun math questions</p>
          </div>
          <div className="info-card">
            <span className="emoji">🎵</span>
            <p>Cool sound effects</p>
          </div>
          <div className="info-card">
            <span className="emoji">🏆</span>
            <p>Amazing rewards</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default StartPage;
