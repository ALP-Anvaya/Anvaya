import React from 'react';
import { ArrowLeft, Star } from 'lucide-react';

// 🎯 Theme configuration for age ranges and UI gradients
const themeData = [
  {
    name: "Number Ninjas",          // Theme name
    ages: [6, 7],                   // Target ages
    gradient: "bg-gradient-green-blue" // CSS gradient class
  },
  {
    name: "Math Warriors",
    ages: [8, 9, 10],
    gradient: "bg-gradient-orange-pink"
  },
  {
    name: "Calculation Champions",
    ages: [11, 12, 13],
    gradient: "bg-gradient-purple-red"
  }
];

const AgeSelection = ({ theme, onAgeSelect, onBack }) => {
  // 🧠 Get selected theme data using index
  const currentTheme = themeData[theme];

  return (
    <div className="age-container">
      
      {/* 🔙 Back to previous screen */}
      <button onClick={onBack} className="back-button">
        <ArrowLeft size={24} />
      </button>

      {/* 🧾 Header Section */}
      <div className="age-header">
        <h1 className="age-title">{currentTheme.name}</h1>
        <p className="age-subtitle">
          Select your age to customize the difficulty
        </p>
      </div>

      {/* 📊 Grid of Age Cards */}
      <div className="age-grid">
        {currentTheme.ages.map((age) => (
          <div
            key={age}
            onClick={() => onAgeSelect(age)} // 🖱️ Click selects age
            className={`age-card ${currentTheme.gradient}`} // 🎨 Gradient from theme
          >
            <div className="age-card-icon">
              <Star size={60} />
            </div>

            <h2 className="age-card-number">Age {age}</h2>

            <p className="age-card-description">
              {age <= 7
                ? "Basic Operations"
                : age <= 10
                ? "Advanced Problems"
                : "Expert Level + BODMAS"}
            </p>
          </div>
        ))}
      </div>

      {/* 🎮 Footer */}
      <div className="theme-footer">
        <p className="theme-footer-text">
          🎮 Each age has specially designed questions for optimal learning! 🎮
        </p>
      </div>
    </div>
  );
};

export default AgeSelection;
