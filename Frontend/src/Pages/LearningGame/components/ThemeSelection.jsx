import React from 'react';
import { Calculator, Zap, Crown } from 'lucide-react';

// List of available themes for different age groups
const themes = [
  {
    name: "Number Ninjas", // Title of the theme
    description: "Perfect for young learners (Ages 6-7)", // Short description
    icon: Calculator, // Icon component for display
    gradient: "bg-gradient-green-blue", // Background gradient class
    ages: "6-7 Years" // Age range text
  },
  {
    name: "Math Warriors",
    description: "Challenge for growing minds (Ages 8-10)",
    icon: Zap,
    gradient: "bg-gradient-orange-pink",
    ages: "8-10 Years"
  },
  {
    name: "Calculation Champions",
    description: "Advanced challenges (Ages 11-13)",
    icon: Crown,
    gradient: "bg-gradient-purple-red",
    ages: "11-13 Years"
  }
];

// Main ThemeSelection component
const ThemeSelection = ({ onThemeSelect }) => {
  return (
    <div className="theme-container">
      
      {/* 🎯 Header Section */}
      <div className="theme-header">
        <h1 className="theme-title">🥷 Math Ninja 🥷</h1>
        <p className="theme-subtitle">
          Slice through math problems like a true ninja!
        </p>
      </div>

      {/* 🔢 Grid of Themes */}
      <div className="theme-grid">
        {themes.map((theme, index) => {
          const IconComponent = theme.icon; // Get corresponding icon for this theme
          return (
            <div
              key={index}
              onClick={() => onThemeSelect(index)} // Notify parent component of selected theme
              className={`theme-card ${theme.gradient}`} // Card with unique background
            >
              {/* Icon Display */}
              <div className="theme-card-icon">
                <IconComponent size={80} />
              </div>

              {/* Theme Title and Description */}
              <h2 className="theme-card-title">{theme.name}</h2>
              <p className="theme-card-description">{theme.description}</p>

              {/* Age Range Tag */}
              <div className="theme-card-age">
                <span>{theme.ages}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 📢 Footer Section */}
      <div className="theme-footer">
        <p className="theme-footer-text">
          🎯 Choose your difficulty level and start your ninja journey! 🎯
        </p>
      </div>
    </div>
  );
};

export default ThemeSelection;
