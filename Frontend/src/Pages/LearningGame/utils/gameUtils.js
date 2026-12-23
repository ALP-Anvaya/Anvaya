/**
 * Game Utilities for Math Ninja Game
 * Contains all utility functions for game logic, sound effects, and calculations
 */

/**
 * Validate game state to ensure it's in a consistent state
 * @param {Object} gameState - Current game state
 * @returns {boolean} True if valid
 */
export const validateGameState = (gameState) => {
  if (!gameState) return false;
  
  const validScreens = ['themes', 'ages', 'game', 'levelComplete', 'results'];
  
  // Check if current screen is valid
  if (!validScreens.includes(gameState.currentScreen)) {
    return false;
  }
  
  // Validate screen-specific requirements
  switch (gameState.currentScreen) {
    case 'ages':
      return gameState.selectedTheme !== null;
    case 'game':
    case 'levelComplete':
    case 'results':
      return gameState.selectedTheme !== null && gameState.selectedAge !== null;
    default:
      return true;
  }
};

/**
 * Play sound effects using Web Audio API
 * @param {string} soundType - Type of sound to play
 */
export const playSound = (soundType) => {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    const playTone = (frequency, duration, type = 'sine') => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      oscillator.type = type;
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    };
    
    switch (soundType) {
      case 'correct':
        // Happy ascending tone
        playTone(523.25, 0.2); // C5
        setTimeout(() => playTone(659.25, 0.2), 100); // E5
        setTimeout(() => playTone(783.99, 0.3), 200); // G5
        break;
        
      case 'wrong':
        // Descending error tone
        playTone(392, 0.3, 'sawtooth'); // G4
        setTimeout(() => playTone(293.66, 0.4, 'sawtooth'), 150); // D4
        break;
        
      case 'bubble':
        // Pop sound
        playTone(800, 0.1, 'square');
        break;
        
      case 'levelComplete':
        // Victory fanfare
        playTone(523.25, 0.2); // C5
        setTimeout(() => playTone(659.25, 0.2), 100); // E5
        setTimeout(() => playTone(783.99, 0.2), 200); // G5
        setTimeout(() => playTone(1046.5, 0.4), 300); // C6
        break;
        
      default:
        // Default click sound
        playTone(440, 0.1);
    }
  } catch (error) {
    // Silently fail if audio context is not supported
    console.log('Audio not supported or blocked');
  }
};

/**
 * Create bubble positions for the game
 * @param {Array} answerOptions - Array of answer options
 * @returns {Array} Array of bubble objects with positions and colors
 */
export const createBubblePositions = (answerOptions, bounds) => {
  const width = bounds?.width || window.innerWidth;
  const height = bounds?.height || window.innerHeight;
  const availableWidth = Math.max(0, width - 80);
  const bubbleColors = [
    'bubble-red',
    'bubble-blue', 
    'bubble-green',
    'bubble-yellow',
    'bubble-purple',
    'bubble-pink',
    'bubble-orange',
    'bubble-teal',
    'bubble-indigo',
    'bubble-cyan'
  ];
  
  const bubbles = answerOptions.map((option, index) => {
    // Generate random positions ensuring bubbles don't overlap too much
    const x = Math.random() * availableWidth;
    const y = height + (index * 150) + Math.random() * 100;
    
    return {
      id: `bubble-${index}-${Date.now()}`,
      answer: option.value,
      isCorrect: option.isCorrect,
      x: Math.max(0, Math.min(x, availableWidth)),
      y: y,
      color: bubbleColors[index % bubbleColors.length]
    };
  });
  
  return bubbles;
};

/**
 * Get motivational quote based on performance
 * @param {number} percentage - Score percentage
 * @param {number} levelsCompleted - Number of levels completed
 * @returns {string} Motivational quote
 */
export const getMotivationalQuote = (percentage, levelsCompleted = 0) => {
  const quotes = {
    excellent: [
      "🌟 Outstanding work! You're a true Math Ninja! 🌟",
      "🏆 Perfect performance! You've mastered these skills! 🏆",
      "⭐ Incredible! Your math skills are truly impressive! ⭐",
      "🎯 Bullseye! You hit every target perfectly! 🎯"
    ],
    great: [
      "🎉 Great job! You're really getting the hang of this! 🎉",
      "👏 Well done! Your hard work is paying off! 👏",
      "🚀 Fantastic effort! You're improving rapidly! 🚀",
      "💪 Strong performance! Keep up the excellent work! 💪"
    ],
    good: [
      "👍 Good work! You're on the right track! 👍",
      "📈 Nice progress! Every step counts! 📈",
      "🌱 You're growing stronger with each question! 🌱",
      "⚡ Good effort! Practice makes perfect! ⚡"
    ],
    needsWork: [
      "🌟 Every expert was once a beginner! Keep practicing! 🌟",
      "💡 Learning is a journey! You're making progress! 💡",
      "🎯 Don't give up! Each mistake teaches you something new! 🎯",
      "🌈 Remember: Practice makes progress, not perfection! 🌈"
    ]
  };
  
  let category;
  if (percentage >= 90) category = 'excellent';
  else if (percentage >= 75) category = 'great';
  else if (percentage >= 60) category = 'good';
  else category = 'needsWork';
  
  const selectedQuotes = quotes[category];
  const randomQuote = selectedQuotes[Math.floor(Math.random() * selectedQuotes.length)];
  
  // Add level completion bonus message
  if (levelsCompleted >= 5) {
    return randomQuote + " 🏅 Amazing! You completed all 5 levels! 🏅";
  } else if (levelsCompleted >= 3) {
    return randomQuote + " 🎖️ Great progress through multiple levels! 🎖️";
  }
  
  return randomQuote;
};

/**
 * Calculate letter grade based on percentage
 * @param {number} percentage - Score percentage
 * @returns {Object} Grade object with grade and color
 */
export const calculateGrade = (percentage) => {
  if (percentage >= 97) return { grade: 'A+', color: 'grade-a-plus' };
  if (percentage >= 93) return { grade: 'A', color: 'grade-a' };
  if (percentage >= 90) return { grade: 'A-', color: 'grade-a-minus' };
  if (percentage >= 87) return { grade: 'B+', color: 'grade-b-plus' };
  if (percentage >= 83) return { grade: 'B', color: 'grade-b' };
  if (percentage >= 80) return { grade: 'B-', color: 'grade-b-minus' };
  if (percentage >= 77) return { grade: 'C+', color: 'grade-c-plus' };
  if (percentage >= 73) return { grade: 'C', color: 'grade-c' };
  if (percentage >= 70) return { grade: 'C-', color: 'grade-c-minus' };
  if (percentage >= 67) return { grade: 'D+', color: 'grade-d-plus' };
  if (percentage >= 63) return { grade: 'D', color: 'grade-d' };
  if (percentage >= 60) return { grade: 'D-', color: 'grade-d-minus' };
  return { grade: 'F', color: 'grade-f' };
};


/**
 * Format time in MM:SS format
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time string
 */
export const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Get solution explanation for a math problem
 * @param {string} question - The math question
 * @param {number} answer - The correct answer
 * @returns {string} Step-by-step explanation
 */
export const getSolutionExplanation = (question, answer) => {
  // Remove the "= ?" part from the question to get the expression
  const expression = question.replace(/\s*=\s*\?.*$/, '').trim();
  
  // Check for different operation types
  if (expression.includes('×') || expression.includes('*')) {
    const parts = expression.split(/\s*[×*]\s*/);
    if (parts.length === 2) {
      return `To multiply ${parts[0]} × ${parts[1]}: Think of it as adding ${parts[0]} groups of ${parts[1]}, which equals ${answer}.`;
    }
  }
  
  if (expression.includes('÷') || expression.includes('/')) {
    const parts = expression.split(/\s*[÷/]\s*/);
    if (parts.length === 2) {
      return `To divide ${parts[0]} ÷ ${parts[1]}: How many groups of ${parts[1]} can fit into ${parts[0]}? The answer is ${answer}.`;
    }
  }
  
  if (expression.includes('+')) {
    const parts = expression.split(/\s*\+\s*/);
    if (parts.length === 2) {
      return `To add ${parts[0]} + ${parts[1]}: Start with ${parts[0]} and count up ${parts[1]} more to get ${answer}.`;
    }
  }
  
  if (expression.includes('-')) {
    const parts = expression.split(/\s*-\s*/);
    if (parts.length === 2) {
      return `To subtract ${parts[0]} - ${parts[1]}: Start with ${parts[0]} and take away ${parts[1]} to get ${answer}.`;
    }
  }
  
  // Handle BODMAS/Order of operations
  if (expression.includes('(') || (expression.match(/[+\-×÷*/]/g) || []).length > 1) {
    return `This problem uses the order of operations (BODMAS/PEMDAS): First do operations in brackets, then multiplication and division (left to right), then addition and subtraction (left to right). Following these rules gives us ${answer}.`;
  }
  
  // Default explanation
  return `The correct answer is ${answer}. Try working through the problem step by step, following the order of operations if needed.`;
};