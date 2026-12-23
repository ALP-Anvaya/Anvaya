import React, { useEffect, useState } from 'react';
import PersonalizedFeedback from '../../../components/PersonalizedFeedback';
import {
  Star, Clock, Target, Trophy, RotateCcw, Award,
  BookOpen, X, CheckCircle, AlertCircle, Timer
} from 'lucide-react';
import {
  getMotivationalQuote, calculateGrade,
  formatTime, getSolutionExplanation
} from '../utils/gameUtils';

const ResultPage = ({ results, age, wrongAnswers = [], onRestart }) => {
  // UI states
  const [showPapers, setShowPapers] = useState(false); // for paper animation
  const [showWrongAnswers, setShowWrongAnswers] = useState(false); // for review modal

  // Calculate percentage score
  const percentage = results.totalQuestions > 0 ? Math.round((results.correctAnswers / results.totalQuestions) * 100) : 0;

  // Get quote and grade based on performance
  const quote = getMotivationalQuote(percentage, results.levelsCompleted);
  const grade = calculateGrade(percentage);

  // Show animation once component mounts
  useEffect(() => {
    setShowPapers(true);
  }, []);

  // Separate wrong answers into timeout and incorrect
  const incorrectAnswers = wrongAnswers.filter(wa => wa.userAnswer !== 'No Answer (Time Out)');
  const timeoutAnswers = wrongAnswers.filter(wa => wa.userAnswer === 'No Answer (Time Out)');

  return (
    <div className="result-container">
      {/* 🎉 Falling Papers Animation */}
      {showPapers && (
        <div className="result-papers">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="result-paper"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>
      )}

      {/* 🧐 Review Modal for Wrong Answers */}
      {showWrongAnswers && (
        <div className="result-modal">
          <div className="result-modal-content">
            {/* Close button for modal */}
            <button
              onClick={() => setShowWrongAnswers(false)}
              className="result-modal-close"
            >
              <X size={20} />
            </button>

            {/* Modal header */}
            <div className="review-header">
              <BookOpen size={60} className="review-icon" />
              <h2 className="review-title">Learning Review</h2>
              <p className="review-subtitle">Let's review and learn from the questions you missed</p>
            </div>

            {/* If perfect score */}
            {wrongAnswers.length === 0 ? (
              <div className="review-perfect">
                <CheckCircle size={80} className="review-perfect-icon" />
                <h3 className="review-perfect-title">Perfect Score!</h3>
                <p className="review-perfect-text">You didn't miss any questions. Excellent work!</p>
              </div>
            ) : (
              <div>
                {/* Summary stats of mistakes */}
                <div className="review-stats">
                  <div className="review-stat review-stat-red">
                    <AlertCircle size={32} className="review-stat-icon" />
                    <div className="review-stat-value">{incorrectAnswers.length}</div>
                    <div className="review-stat-label">Incorrect Answers</div>
                  </div>

                  <div className="review-stat review-stat-orange">
                    <Timer size={32} className="review-stat-icon" />
                    <div className="review-stat-value">{timeoutAnswers.length}</div>
                    <div className="review-stat-label">Timed Out</div>
                  </div>

                  <div className="review-stat review-stat-blue">
                    <Target size={32} className="review-stat-icon" />
                    <div className="review-stat-value">{wrongAnswers.length}</div>
                    <div className="review-stat-label">Total to Review</div>
                  </div>
                </div>

                {/* Loop through all wrong answers */}
                <div className="review-questions">
                  <h3 className="review-questions-title">
                    <BookOpen size={28} />
                    Questions to Review ({wrongAnswers.length})
                  </h3>

                  {wrongAnswers.map((wrongAnswer, index) => {
                    const isTimeout = wrongAnswer.userAnswer === 'No Answer (Time Out)';

                    return (
                      <div
                        key={`review-${index}`}
                        className={`review-question ${isTimeout ? 'review-question-timeout' : 'review-question-incorrect'}`}
                      >
                        {/* Badge showing level and status */}
                        <div className="review-question-header">
                          <span className="review-question-badge">
                            Level {wrongAnswer.level} • Question {index + 1}
                          </span>
                          <span className="review-question-status">
                            {isTimeout ? 'TIME OUT' : 'INCORRECT'}
                          </span>
                        </div>

                        {/* Question Text */}
                        <div className="review-question-content">
                          <h4>📝 Question:</h4>
                          <p>{wrongAnswer.question}</p>
                        </div>

                        {/* Correct + User Answer (if not timeout) */}
                        <div className={`review-answers ${isTimeout ? '' : 'review-answers-two'}`}>
                          <div className="review-answer review-answer-correct">
                            <h5><CheckCircle size={18} /> Correct Answer:</h5>
                            <p>{wrongAnswer.correctAnswer}</p>
                          </div>

                          {!isTimeout && (
                            <div className="review-answer review-answer-incorrect">
                              <h5><X size={18} /> Your Answer:</h5>
                              <p>{wrongAnswer.userAnswer}</p>
                            </div>
                          )}
                        </div>

                        {/* Explanation */}
                        <div className="review-solution">
                          <h5><BookOpen size={18} /> Solution & Explanation:</h5>
                          <p>{getSolutionExplanation(wrongAnswer.question, wrongAnswer.correctAnswer)}</p>
                        </div>

                        {/* Timeout Tip */}
                        {isTimeout && (
                          <div className="review-timeout-tip">
                            <p>⏰ Tip: Try to answer faster next time! The correct bubble escaped before you could click it.</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Study Tips */}
                <div className="review-tips">
                  <h4>💡 Study Tips</h4>
                  <div className="review-tips-list">
                    <p>• <strong>Practice regularly:</strong> Work on similar problems daily</p>
                    <p>• <strong>Take your time:</strong> Read each question carefully</p>
                    <p>• <strong>Check your work:</strong> Always verify your calculations</p>
                    <p>• <strong>Learn from mistakes:</strong> Understanding errors helps you improve</p>
                    {timeoutAnswers.length > 0 && (
                      <p>• <strong>Speed up:</strong> Practice mental math to answer faster</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 🏁 Final Results Summary Card */}
      <div className="result-card">
        {/* Header */}
        <div className="result-header">
          <Trophy size={80} />
          <h1>🎉 Congratulations! 🎉</h1>
          <p>Mission Complete, Math Ninja!</p>
        </div>

        {/* Grade Display */}
        <div className="result-grade">
          <div className={`result-grade-letter ${grade.color}`}>{grade.grade}</div>
          <div className="result-grade-percentage">{percentage}%</div>
        </div>

        {/* Stats Grid */}
        <div className="result-stats">
          <div className="result-stat result-stat-blue">
            <Star size={32} />
            <div>{results.score}</div>
            <div>Score</div>
          </div>

          <div className="result-stat result-stat-green">
            <Target size={32} />
            <div>{results.correctAnswers}/{results.totalQuestions}</div>
            <div>Correct</div>
          </div>

          <div className="result-stat result-stat-purple">
            <Clock size={32} />
            <div>{formatTime(results.timeSpent)}</div>
            <div>Time</div>
          </div>

          <div className="result-stat result-stat-red">
            <div style={{ fontSize: '2rem' }}>❤️</div>
            <div>{results.livesRemaining}</div>
            <div>Lives Left</div>
          </div>

          <div className="result-stat result-stat-yellow">
            <Award size={32} />
            <div>{results.levelsCompleted || 0}</div>
            <div>Levels</div>
          </div>
        </div>

        {/* Motivational Quote */}
        <div className="result-quote">
          <p>{quote}</p>
        </div>

        <PersonalizedFeedback percentage={percentage} />

        {/* Action Buttons */}
        <div className="result-buttons">
          <button onClick={onRestart} className="result-button result-button-primary">
            <RotateCcw size={24} />
            <span>Play Again</span>
          </button>

          <button onClick={() => setShowWrongAnswers(true)} className="result-button result-button-secondary">
            <BookOpen size={24} />
            <span>Review Mistakes ({wrongAnswers.length})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
