import React, { useEffect, useRef } from 'react';
import axios from 'axios';
import PersonalizedFeedback from '../../components/PersonalizedFeedback';

function ReportScreen({ results, score, totalQuestions, onRestart }) {
  const totalTime = results.reduce((sum, result) => sum + result.timeTaken, 0);
  const averageTime = results.length > 0 ? Math.round(totalTime / results.length) : 0;
  const accuracy = Math.round((score / totalQuestions) * 100);
  const correctAnswers = results.filter(r => r.isCorrect);
  const incorrectAnswers = results.filter(r => !r.isCorrect);
  const fastest = results.length > 0 ? Math.min(...results.map(r => r.timeTaken)) : 0;

  const getPerformanceMessage = () => {
    if (accuracy >= 90) return "🌟 Outstanding! You're a word wizard!";
    if (accuracy >= 70) return "🎉 Great job! Keep up the good work!";
    if (accuracy >= 50) return "👍 Good effort! Practice makes perfect!";
    return "💪 Keep trying! You'll get better with practice!";
  };

  const getGrade = () => {
    if (accuracy >= 90) return "A+";
    if (accuracy >= 80) return "A";
    if (accuracy >= 70) return "B";
    if (accuracy >= 60) return "C";
    return "Keep Practicing!";
  };

  // ✅ Prevent duplicate POST using a ref
  const hasSubmitted = useRef(false);

  useEffect(() => {
    const student_id = localStorage.getItem('userId');
    if (!student_id || hasSubmitted.current) return;

    hasSubmitted.current = true;

    axios.post(
`${process.env.REACT_APP_API_URL}/api/result/game`,
{
      student_id,
      gameName: 'Word Scramble Adventure',
      score,
      timeTaken: totalTime,
    }).catch((err) => {
      console.error('❌ Error saving game result:', err);
    });
 }, [score, totalTime]);

  return (
    <div className="screen report-screen">
      <h1>📊 Your Game Report</h1>

      <div className="score-summary">
        <div className="score-card"><h3>Final Score</h3><div className="value">{score}/{totalQuestions}</div></div>
        <div className="score-card"><h3>Accuracy</h3><div className="value">{accuracy}%</div></div>
        <div className="score-card"><h3>Total Time</h3><div className="value">{totalTime}s</div></div>
        <div className="score-card"><h3>Grade</h3><div className="value">{getGrade()}</div></div>
      </div>

      <div className="analysis-section">
        <h3>📈 Performance Analysis</h3>
        <div className="analysis-grid">
          <div className="analysis-item"><div className="label">Correct Answers</div><div className="value">{correctAnswers.length}</div></div>
          <div className="analysis-item"><div className="label">Incorrect Answers</div><div className="value">{incorrectAnswers.length}</div></div>
          <div className="analysis-item"><div className="label">Average Time</div><div className="value">{averageTime}s</div></div>
          <div className="analysis-item"><div className="label">Fastest Answer</div><div className="value">{fastest}s</div></div>
        </div>
        <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '1.2rem', color: '#4a5568' }}>
          {getPerformanceMessage()}
        </p>
      </div>

      <div className="questions-review">
        <h2>📝 Question Review</h2>
        {results.map((result, index) => {
          const question = result.question || {};
          return (
            <div key={index} className={`question-item ${result.isCorrect ? 'correct' : 'incorrect'}`}>
              <h4>
                {result.isCorrect ? '✅' : '❌'} Question {index + 1}: {question.description || "No description available"}
              </h4>
              <div className="question-details">
                <span><strong>Scrambled:</strong> {question.scrambled || "N/A"}</span>
                <span><strong>Correct Answer:</strong> {result.correctAnswer || "N/A"}</span>
                <span><strong>Your Answer:</strong> {result.userAnswer || 'Skipped'}</span>
                <span><strong>Time Taken:</strong> {result.timeTaken}s</span>
              </div>
            </div>
          );
        })}
      </div>

      <PersonalizedFeedback percentage={Number.isFinite(accuracy) ? accuracy : 0} />

      <div className="restart-options">
        <button className="restart-button" onClick={onRestart}>
          🔄 Play Again
        </button>
      </div>
    </div>
  );
}

export default ReportScreen;
