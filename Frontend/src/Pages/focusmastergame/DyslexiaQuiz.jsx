import React, { useState, useEffect, useCallback } from 'react';
import { Shuffle, CheckCircle } from 'lucide-react';
import Celebration from './Celebration';
import Timer from './Timer';
import { dyslexiaQuestions } from './data/questions';

const DyslexiaQuiz = ({ onComplete }) => {
  // 🧠 State management for quiz progress and interaction
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scrambledLetters, setScrambledLetters] = useState([]); // 🔄 Letters to choose from
  const [selectedLetters, setSelectedLetters] = useState([]); // ✅ User-selected letters
  const [showCelebration, setShowCelebration] = useState(false);
  const [showEncouragement, setShowEncouragement] = useState(false);
  const [results, setResults] = useState([]); // 📊 Stores each question’s result
  const [isComplete, setIsComplete] = useState(false);
  const [startTime] = useState(Date.now()); // ⏱️ Overall quiz timer
  const [questionStartTime, setQuestionStartTime] = useState(Date.now()); // 🕒 Per-question timer
  const [currentTime, setCurrentTime] = useState(0); // Used by Timer component

  // 🔀 Function to shuffle letters and reset state
  const scrambleWord = useCallback(() => {
    const word = dyslexiaQuestions[currentQuestion].word;
    const letters = word.split('');
    const scrambled = [...letters].sort(() => Math.random() - 0.5); // Random shuffle
    setScrambledLetters(scrambled.map((letter, index) => ({ letter, id: index })));
    setSelectedLetters([]);
    setQuestionStartTime(Date.now()); // Reset question timer
  }, [currentQuestion]);

  // 🔁 Run every time question changes
  useEffect(() => {
    scrambleWord();
  }, [scrambleWord]);

  // 🧩 Handle letter selection
  const selectLetter = (letterId) => {
    const letter = scrambledLetters.find(l => l.id === letterId);
    if (letter) {
      setSelectedLetters([...selectedLetters, letter]); // Add to selected
      setScrambledLetters(scrambledLetters.filter(l => l.id !== letterId)); // Remove from pool
    }
  };

  // ↩️ Handle undo selection
  const unselectLetter = (letterId) => {
    const letter = selectedLetters.find(l => l.id === letterId);
    if (letter) {
      setScrambledLetters([...scrambledLetters, letter]);
      setSelectedLetters(selectedLetters.filter(l => l.id !== letterId));
    }
  };

  // ✅ Validate constructed word and store result
  const checkAnswer = () => {
    const userWord = selectedLetters.map(l => l.letter).join('').toLowerCase();
    const correctWord = dyslexiaQuestions[currentQuestion].word.toLowerCase();
    const isCorrect = userWord === correctWord;
    const questionTime = Math.floor((Date.now() - questionStartTime) / 1000);

    const questionResult = {
      question: dyslexiaQuestions[currentQuestion],
      userAnswer: userWord,
      correct: isCorrect,
      timeSpent: questionTime,
      attempts: results.filter(r => r.question.id === dyslexiaQuestions[currentQuestion].id).length + 1
    };

    // 📝 Store result (replacing previous attempts for the same question)
    setResults(prev =>
      [...prev.filter(r => r.question.id !== dyslexiaQuestions[currentQuestion].id), questionResult]
    );

    if (isCorrect) {
      setShowCelebration(true); // 🎉 Show celebration overlay
      setTimeout(() => {
        setShowCelebration(false);
        if (currentQuestion < dyslexiaQuestions.length - 1) {
          setCurrentQuestion(currentQuestion + 1); // ➡️ Go to next question
        } else {
          completeQuiz(); // 🏁 Quiz completed
        }
      }, 2000);
    } else {
      setShowEncouragement(true); // 💪 Show retry encouragement
      setTimeout(() => {
        setShowEncouragement(false);
        scrambleWord(); // 🔁 Shuffle and reset
      }, 2000);
    }
  };

  // 🧾 Final score calculation and result submission
  const completeQuiz = () => {
    const totalTime = Math.floor((Date.now() - startTime) / 1000);
    const correctAnswers = results.filter(r => r.correct).length;
    const totalAttempts = results.reduce((sum, r) => sum + r.attempts, 0);
    const averageTimePerQuestion = results.reduce((sum, r) => sum + r.timeSpent, 0) / results.length;

    const finalResults = {
      quizType: 'dyslexia',
      totalQuestions: dyslexiaQuestions.length,
      correctAnswers,
      totalAttempts,
      totalTime,
      averageTimePerQuestion,
      averageAttempts: totalAttempts / results.length,
      score: correctAnswers,
      accuracy: (correctAnswers / dyslexiaQuestions.length) * 100,
      difficulty: dyslexiaQuestions[0].difficulty,
      timeCompleted: new Date().toISOString(),
      detailedResults: results
    };

    setIsComplete(true);
    onComplete(finalResults); // 📤 Send results to parent
  };

  const currentQ = dyslexiaQuestions[currentQuestion]; // 👈 Current question object

  return (
    <div className="quiz-container dyslexia-quiz">
      <div className="quiz-header">
        <div className="quiz-title-row">
          <h2>Word Builder Challenge</h2>
          <Timer isRunning={!isComplete} onTimeUpdate={setCurrentTime} />
        </div>

        {/* 📊 Progress Bar */}
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${((currentQuestion + 1) / dyslexiaQuestions.length) * 100}%` }}
          />
        </div>

        {/* 📈 Stats: current Q & score */}
        <div className="quiz-stats">
          <span>Question {currentQuestion + 1} of {dyslexiaQuestions.length}</span>
          <span>Score: {results.filter(r => r.correct).length}</span>
        </div>
      </div>

      <div className="question-section">
        {/* 💡 Visual + hint */}
        <div className="hint-card">
          <div className="hint-image">
            <span style={{ fontSize: '4rem' }}>{currentQ.emoji}</span>
          </div>
          <p className="hint-text">{currentQ.hint}</p>
          <div className="difficulty-badge">{currentQ.difficulty}</div>
        </div>

        <div className="word-building-area">
          <h3>Build the word:</h3>

          {/* 🧩 Letters user has selected */}
          <div className="selected-letters">
            {selectedLetters.map((letter) => (
              <button
                key={letter.id}
                className="letter-button selected"
                onClick={() => unselectLetter(letter.id)}
              >
                {letter.letter}
              </button>
            ))}
            {selectedLetters.length === 0 && <div className="empty-word">Click letters below</div>}
          </div>

          {/* 🌀 Remaining letters */}
          <div className="available-letters">
            {scrambledLetters.map((letter) => (
              <button
                key={letter.id}
                className="letter-button available"
                onClick={() => selectLetter(letter.id)}
              >
                {letter.letter}
              </button>
            ))}
          </div>

          {/* 🎮 Action buttons */}
          <div className="quiz-actions">
            <button className="action-btn shuffle-btn" onClick={scrambleWord}>
              <Shuffle size={20} />
              Mix Letters
            </button>
            <button 
              className="action-btn check-btn"
              onClick={checkAnswer}
              disabled={selectedLetters.length === 0} // 🚫 Prevent empty submission
            >
              <CheckCircle size={20} />
              Check Word
            </button>
          </div>
        </div>
      </div>

      {/* 🎉 Feedback overlays */}
      {showCelebration && <Celebration message="Amazing! You got it right!" type="success" />}
      {showEncouragement && <Celebration message="Don't worry! Try again, you can do it!" type="encouragement" />}
    </div>
  );
};

export default DyslexiaQuiz;
