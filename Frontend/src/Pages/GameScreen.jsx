import React, { useState, useEffect } from 'react';
import EmotionDetector from '../EmotionDetector';

function GameScreen({ question, questionNumber, totalQuestions, onAnswer, startTime }) {
  // 🔤 Stores the user’s input
  const [userAnswer, setUserAnswer] = useState('');

  // 🕓 Timestamp when current question starts
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  // ✅ Feedback for submitted answer
  const [feedback, setFeedback] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);

  // 🧭 Timer tracking total time since game started
  const [currentTime, setCurrentTime] = useState(0);

  // 😊 Current detected emotion
  const [currentEmotion, setCurrentEmotion] = useState(null);

  // 🚨 Signal to tell EmotionDetector when an answer was submitted
  const [submitSignal, setSubmitSignal] = useState(null);

  const userId = localStorage.getItem('userId');

  // ⏱ Update timer every second based on startTime prop
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime]);

  // 🔄 Reset input and states when new question loads
  useEffect(() => {
    setQuestionStartTime(Date.now());
    setUserAnswer('');
    setFeedback('');
    setShowFeedback(false);
    setSubmitSignal(null);
    setCurrentEmotion(null);
  }, [question]);

  // ✅ Handle answer submission
  const handleSubmit = () => {
    if (!userAnswer.trim()) return;

    const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);
    const isCorrect = userAnswer.trim().toUpperCase() === question.word.toUpperCase();

    // 🎉 Show feedback and trigger next question after delay
    setFeedback(isCorrect ? 'Correct! Well done! 🎉' : `Incorrect. The correct answer was: ${question.word}`);
    setShowFeedback(true);
    setSubmitSignal(Date.now());

    setTimeout(() => {
      onAnswer(isCorrect, userAnswer.trim(), timeTaken, currentEmotion);
    }, 2000);
  };

  // 🔄 Handle skip logic
  const handleSkip = () => {
    const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);
    setFeedback(`Skipped. The correct answer was: ${question.word}`);
    setShowFeedback(true);
    setSubmitSignal(Date.now());

    setTimeout(() => {
      onAnswer(false, '', timeTaken, currentEmotion);
    }, 2000);
  };

  // ⌨ Allow Enter key to submit answer
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !showFeedback) {
      handleSubmit();
    }
  };

  // 📊 Progress bar value (in %)
  const progress = (questionNumber / totalQuestions) * 100;

  return (
    <div className="screen game-screen" style={{ position: 'relative' }}>
      {/* 🧭 Header with Timer and Progress Bar */}
      <div className="game-header">
        <div className="timer-section">
          <span>⏰ Time:</span>
          <div className="timer">{currentTime}s</div>
        </div>

        <div className="progress-section">
          <div className="progress-text">
            Question {questionNumber} of {totalQuestions}
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      </div>

      {/* ❓ Question Display */}
      <div className="question-section">
        <div className="description">
          💡 {question.description || 'No hint available'}
        </div>
        <div className="scrambled-word">
          {question.scrambled || '----'}
        </div>
        <div className="word-length-hint">
          💭 The word has {question.word ? question.word.length : '?'} letters
        </div>
      </div>

      {/* 📝 Answer Input Section */}
      {!showFeedback && (
        <div className="answer-section">
          <input
            type="text"
            className="answer-input"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your answer here..."
            autoFocus
          />
          <div>
            <button className="submit-button" onClick={handleSubmit} disabled={!userAnswer.trim()}>
              Submit Answer
            </button>
            <button className="skip-button" onClick={handleSkip}>
              Skip Question
            </button>
          </div>
        </div>
      )}

      {/* 💬 Feedback Section after answer or skip */}
      {showFeedback && (
        <div className={`feedback ${feedback.includes('Correct') ? 'correct' : 'incorrect'}`}>
          {feedback}
        </div>
      )}

      {/* 📷 Emotion Detection Camera (Bottom Right Corner) */}
      <div
        style={{
          position: 'absolute',
          bottom: '20px',
          right: '30px',
          width: '160px',
          height: '160px',
          borderRadius: '12px',
          overflow: 'hidden',
          backgroundColor: '#fff',
          boxShadow: '0 0 10px rgba(0, 0, 0, 0.2)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* 🎭 Emotion Detector Component */}
        <EmotionDetector
          questionId={questionNumber}
          submitSignal={submitSignal}
          onFinalEmotion={(emo) => setCurrentEmotion(emo === 'Unknown' ? 'neutral' : emo)}
          showLabel={true}
        />
      </div>
    </div>
  );
}

export default GameScreen;
