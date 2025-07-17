import React, { useState } from 'react';
import { Eye, CheckCircle } from 'lucide-react';
import Celebration from './Celebration';
import Timer from './Timer';
import { visualQuestions } from './data/questions';

const VisualQuiz = ({ onComplete }) => {
  // 🧠 State hooks for quiz progress and user interaction
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showEncouragement, setShowEncouragement] = useState(false);
  const [results, setResults] = useState([]);
  const [isComplete, setIsComplete] = useState(false);

  const [startTime] = useState(Date.now()); // 🕒 Quiz start time
  const [setCurrentTime] = useState(0);     // ⏱️ Placeholder for timer update
  const [questionStartTime, setQuestionStartTime] = useState(Date.now()); // 🧭 Each question start time

  // ✅ User selects an answer
  const selectAnswer = (answerIndex) => {
    setSelectedAnswer(answerIndex);
  };

  // 🧪 Validate answer and update results
  const checkAnswer = () => {
    const isCorrect = selectedAnswer === visualQuestions[currentQuestion].correctAnswer;
    const questionTime = Math.floor((Date.now() - questionStartTime) / 1000);

    const questionResult = {
      question: visualQuestions[currentQuestion],
      userAnswer: selectedAnswer,
      correct: isCorrect,
      timeSpent: questionTime,
      attempts: results.filter(r => r.question.id === visualQuestions[currentQuestion].id).length + 1
    };

    // 📈 Update or replace result for current question
    setResults([
      ...results.filter(r => r.question.id !== visualQuestions[currentQuestion].id),
      questionResult
    ]);

    if (isCorrect) {
      setShowCelebration(true);
      setTimeout(() => {
        setShowCelebration(false);
        if (currentQuestion < visualQuestions.length - 1) {
          setCurrentQuestion(currentQuestion + 1); // ➕ Next question
          setSelectedAnswer(null);
          setQuestionStartTime(Date.now());
        } else {
          completeQuiz(); // 🏁 All questions answered
        }
      }, 2000);
    } else {
      setShowEncouragement(true); // 👏 Encourage retry
      setTimeout(() => {
        setShowEncouragement(false);
        setSelectedAnswer(null);
      }, 2000);
    }
  };

  // 🧾 Finalize and send quiz results
  const completeQuiz = () => {
    const totalTime = Math.floor((Date.now() - startTime) / 1000);
    const correctAnswers = results.filter(r => r.correct).length;
    const totalAttempts = results.reduce((sum, r) => sum + r.attempts, 0);
    const averageTimePerQuestion = results.reduce((sum, r) => sum + r.timeSpent, 0) / results.length;

    const finalResults = {
      quizType: 'visual',
      totalQuestions: visualQuestions.length,
      correctAnswers,
      totalAttempts,
      totalTime,
      averageTimePerQuestion,
      averageAttempts: totalAttempts / results.length,
      score: correctAnswers,
      accuracy: (correctAnswers / visualQuestions.length) * 100,
      difficulty: visualQuestions[0].difficulty,
      timeCompleted: new Date().toISOString(),
      detailedResults: results
    };

    setIsComplete(true);
    onComplete(finalResults); // 📤 Pass results to parent
  };

  const currentQ = visualQuestions[currentQuestion]; // 📌 Current question data

  return (
    <div className="quiz-container visual-quiz">
      {/* 🧠 Header Section */}
      <div className="quiz-header">
        <div className="quiz-title-row">
          <h2>Picture Explorer Challenge</h2>
          <Timer isRunning={!isComplete} onTimeUpdate={setCurrentTime} />
        </div>

        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${((currentQuestion + 1) / visualQuestions.length) * 100}%` }}
          />
        </div>

        <div className="quiz-stats">
          <span>Question {currentQuestion + 1} of {visualQuestions.length}</span>
          <span>Score: {results.filter(r => r.correct).length}</span>
        </div>
      </div>

      {/* 🖼️ Question Image and Description */}
      <div className="question-section">
        <div className="image-section">
          <div className="image-container">
            <div className="main-image">
              <span style={{ fontSize: '6rem' }}>{currentQ.mainImage}</span>
            </div>
            <h3>{currentQ.question}</h3>
            <div className="difficulty-badge">{currentQ.difficulty}</div>
          </div>
        </div>

        {/* ✅ Answer Options */}
        <div className="answers-section">
          <h3>Choose the best answer:</h3>

          <div className="visual-options">
            {currentQ.options.map((option, index) => (
              <button
                key={index}
                className={`visual-option ${selectedAnswer === index ? 'selected' : ''}`}
                onClick={() => selectAnswer(index)}
              >
                <div className="option-image">
                  <span style={{ fontSize: '3rem' }}>{option.emoji}</span>
                </div>
                <div className="option-text">{option.text}</div>
              </button>
            ))}
          </div>

          {/* 🎮 Action Buttons */}
          <div className="quiz-actions">
            <button 
              className="action-btn look-again-btn"
              onClick={() => setSelectedAnswer(null)}
            >
              <Eye size={20} />
              Look Again
            </button>

            <button 
              className="action-btn check-btn"
              onClick={checkAnswer}
              disabled={selectedAnswer === null}
            >
              <CheckCircle size={20} />
              Check Answer
            </button>
          </div>
        </div>
      </div>

      {/* 🎉 Feedback Components */}
      {showCelebration && (
        <Celebration 
          message="Excellent observation! You're amazing!"
          type="success"
        />
      )}

      {showEncouragement && (
        <Celebration 
          message="Keep looking! You'll spot it soon!"
          type="encouragement"
        />
      )}
    </div>
  );
};

export default VisualQuiz;
