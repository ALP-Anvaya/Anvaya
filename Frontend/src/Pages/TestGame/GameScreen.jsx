import React, { useState, useEffect } from 'react';
import EmotionDetector from '../EmotionDetector'; // Adjust path if needed

function GameScreen({ question, questionNumber, totalQuestions, onAnswer, startTime }) {
  const [userAnswer, setUserAnswer] = useState('');
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [feedback, setFeedback] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [currentEmotion, setCurrentEmotion] = useState(null);
  const [submitSignal, setSubmitSignal] = useState(null); // 🔄 Used to finalize emotion

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  // Reset state on question change
  useEffect(() => {
    setQuestionStartTime(Date.now());
    setUserAnswer('');
    setFeedback('');
    setShowFeedback(false);
    setSubmitSignal(null); // Reset signal
    setCurrentEmotion(null); // Reset captured emotion
  }, [question]);

  const handleSubmit = () => {
    if (!userAnswer.trim()) return;

    const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);
    const isCorrect = userAnswer.toUpperCase() === question.word.toUpperCase();

    setFeedback(isCorrect ? 'Correct! Well done! 🎉' : `Incorrect. The correct answer was: ${question.word}`);
    setShowFeedback(true);
    setSubmitSignal(Date.now()); // ⏱ trigger emotion finalization

    setTimeout(() => {
      onAnswer(isCorrect, userAnswer.trim(), timeTaken, currentEmotion);
    }, 2000);
  };

  const handleSkip = () => {
    const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);
    setFeedback(`Skipped. The correct answer was: ${question.word}`);
    setShowFeedback(true);
    setSubmitSignal(Date.now()); // ⏱ trigger emotion finalization

    setTimeout(() => {
      onAnswer(false, '', timeTaken, currentEmotion);
    }, 2000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !showFeedback) {
      handleSubmit();
    }
  };

  const progress = (questionNumber / totalQuestions) * 100;

  return (
    <div className="screen game-screen">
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

      {showFeedback && (
        <div className={`feedback ${feedback.includes('Correct') ? 'correct' : 'incorrect'}`}>
          {feedback}
        </div>
      )}

      {/* Emotion Detection Component */}
      <EmotionDetector
        questionId={questionNumber} // 🆕 resets per question
        submitSignal={submitSignal} // 🆕 finalize on submit/skip
        onFinalEmotion={(emo) => setCurrentEmotion(emo === 'Unknown' ? 'neutral' : emo)}
      />
    </div>
  );
}

export default GameScreen;
