// 📁 src/Pages/TestQuiz/QuizPage.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import {getGeneratedQuestions} from '../../services/aiService';
import {createQuizQuestionPool} from '../../services/quizQuestionPool';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import EmotionDetector from '../EmotionDetector';
import './QuizPage.css';

// Constants
const POINTS_PER_QUESTION = 10;

// Utility function: normalize emotion value
const normalizeEmotion = (emo) => (emo === 'Unknown' ? 'neutral' : emo);

// Utility function: get elapsed time in seconds
const getSeconds = (start) => Math.floor((Date.now() - start) / 1000);

const QuizPage = () => {
  // React Router hooks
  const location = useLocation();
  const navigate = useNavigate();
  const { name, age } = location.state || {};

  // States to manage quiz flow
  const [questions, setQuestions] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [startTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [answerTimes, setAnswerTimes] = useState([]);
  const [emotion, setEmotion] = useState('detecting');
  const [showCamera, setShowCamera] = useState(true);
  const [submitSignal, setSubmitSignal] = useState(null);
  const [nextDifficulty, setNextDifficulty] = useState('easy');
  const [questionLoad, setQuestionLoad] = useState({status:'loading', difficulty:'easy', saved:false});

  const user_id = localStorage.getItem('userId') || 'unknown_user';

  const aiPool = useRef(null);
  if (!aiPool.current) aiPool.current = createQuizQuestionPool(getGeneratedQuestions);
  const requestVersion = useRef(0);

  // Wait for the AI batch before presenting the first (and each subsequent) question.
  // The saved question bank is an explicit alternative, never a silent substitute.
  const fetchNextQuestion = useCallback(async (difficulty, useSaved = false) => {
    const version = ++requestVersion.current;
    const isCurrent = () => version === requestVersion.current;
    setQuestionLoad({status:'loading', difficulty, saved:useSaved});
    const level = ({easy:1,medium:3,hard:5})[difficulty] || 1;

    try {
      let formatted;
      if (useSaved) {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/quiz?difficulty=${difficulty}&count=1`, {timeout: 10000});
        const q = res.data?.[0] || res.data?.questions?.[0];
        if (!q) throw new Error('No saved question received');
        formatted = {question:q.question,options:q.options,correctAnswer:q.answer,difficulty:q.difficulty,source:'saved'};
      } else {
        const generated = await aiPool.current.take(age, level, isCurrent);
        if (!isCurrent() || !generated) return;
        const options = [generated.answer, generated.answer+1, generated.answer+2, generated.answer+3];
        for (let i=options.length-1;i>0;i--) {
          const j=Math.floor(Math.random()*(i+1));
          [options[i],options[j]]=[options[j],options[i]];
        }
        formatted = {question:generated.question.replace(/\s*=\s*\?\s*$/, ''),options,correctAnswer:generated.answer,difficulty,source:generated.source};
      }
      if (!isCurrent()) return;

      setQuestions([formatted]);
      setSelectedAnswer(null);
      setShowResult(false);
      setQuestionStartTime(Date.now());
      setEmotion('detecting');
      setSubmitSignal(null);
      setNextDifficulty(difficulty);
      setQuestionLoad({status:'ready', difficulty, saved:useSaved});
    } catch (err) {
      if (!isCurrent()) return;
      console.error('❌ Error fetching quiz:', err);
      setQuestionLoad({status:'error', difficulty, saved:useSaved});
    }
  }, [age]);

  // Initial fetch; subsequent questions are loaded by the existing answer handler.
  useEffect(() => {
    if (!name || !age) {
      navigate('/quiz2');
      return;
    }
    fetchNextQuestion('easy');
    return () => {requestVersion.current++;};
  }, [name, age, navigate, fetchNextQuestion]);

  // Play correct/wrong sound
  const playSound = (frequency, duration, type = 'correct') => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(type === 'correct' ? 523.25 : 400, audioContext.currentTime);
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.log('Audio not supported');
    }
  };

  // Handle when user selects an answer
  const handleAnswerSelect = async (answer) => {
    if (selectedAnswer !== null) return; // Prevent multiple selections

    setSelectedAnswer(answer);
    setShowResult(true);
    setSubmitSignal(Date.now());

    const currentQ = questions[0];
    const isCorrect = answer === currentQ.correctAnswer;
    const timeSpent = getSeconds(questionStartTime);
    const emotionCleaned = normalizeEmotion(emotion);

    setAnswerTimes((prev) => [...prev, timeSpent]);

    let upcomingDifficulty = nextDifficulty;

    // Submit attempt details to backend
    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/api/submit-attempt`, {
        user_id,
        timeTaken: timeSpent,
        emotion: emotionCleaned,
        isCorrect,
        difficulty: currentQ.difficulty,
      });

      upcomingDifficulty = res.data?.nextDifficulty || nextDifficulty;
    } catch (e) {
      console.error('❌ Failed to submit attempt:', e);
    }

    // Update score and play feedback sound
    if (isCorrect) {
      setScore((prev) => prev + POINTS_PER_QUESTION);
      playSound(523.25, 0.3, 'correct');
    } else {
      playSound(400, 0.3, 'wrong');
    }

    // Delay before loading next question or finishing game
    setTimeout(() => {
      const questionCount = answerTimes.length + 1;

      if (questionCount < 10) {
        fetchNextQuestion(upcomingDifficulty);
        setNextDifficulty(upcomingDifficulty);
      } else {
        const totalTime = Date.now() - startTime;
        const avgTime = [...answerTimes, timeSpent].reduce((a, b) => a + b, 0) / questionCount;
        setShowCamera(false);

        // Navigate to result page
        navigate('/quiz2/result', {
          state: {
            name,
            age,
            score: isCorrect ? score + POINTS_PER_QUESTION : score,
            totalTime,
            avgTime,
          },
        });
      }
    }, 2000); // 2 second delay for feedback display
  };

  // Fallback for missing name or age
  if (!name || !age) return null;

  const loadingPanel = (
    <div className="loading-content" role={questionLoad.status === 'error' ? 'alert' : 'status'}>
      {questionLoad.status === 'error' ? (
        <>
          <h2>{questionLoad.saved ? 'No saved question available' : 'AI question unavailable'}</h2>
          <p>{questionLoad.saved
            ? 'The saved question bank could be empty. Try AI again.'
            : 'Please try again in a minute. If the problem continues, sign in again.'}</p>
          <button type="button" className="btn btn-primary m-2" onClick={() => fetchNextQuestion(questionLoad.difficulty)}>Retry AI</button>
          {!questionLoad.saved && (
            <button type="button" className="btn btn-secondary m-2" onClick={() => fetchNextQuestion(questionLoad.difficulty, true)}>Use saved question instead</button>
          )}
        </>
      ) : (
        <>
          <h2>{questionLoad.saved ? 'Loading saved question…' : 'Generating your AI question…'}</h2>
          <p>{questionLoad.saved ? 'Please wait.' : 'Preparing a math question for you. This may take a moment.'}</p>
        </>
      )}
    </div>
  );

  if (questions.length === 0) return <div className="loading">{loadingPanel}</div>;

  const currentQ = questions[0];
  const currentQuestionNumber = Math.min(answerTimes.length + 1, 10);

  return (
    <div className="quiz-page">
      {/* Header with player info and progress */}
      <div className="quiz-header">
        <div className="player-info">
          <span className="player-name">👋 Hi {name}!</span>
          <span className="difficulty-badge">
            Level: <span className="difficulty-level">{nextDifficulty}</span>
          </span>
          <span className="score">Score: {score}</span>
        </div>

        <span className="progress-text">Question {currentQuestionNumber} of 10</span>
        <div className="progress-bar" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={10} aria-valuenow={currentQuestionNumber}>
          <div className="progress-fill" style={{ width: `${currentQuestionNumber * 10}%` }} />
        </div>
      </div>

      {/* Question and Options */}
      <div className={`quiz-workspace${showCamera ? ' has-camera' : ''}`}>
      <div className="question-container">
        {questionLoad.status !== 'ready' ? loadingPanel : (
        <>
        <div className="question">
          <h2 className="question-text">{currentQ.question} = ?</h2>
          {['openai','ollama','groq'].includes(currentQ.source) && <small>AI-generated practice</small>}
          {currentQ.source === 'saved' && <small>Saved practice question</small>}
        </div>

        <div className="options-grid">
          {currentQ.options.map((option, index) => (
            <button
              key={index}
              className={`option-button ${
                selectedAnswer === option
                  ? option === currentQ.correctAnswer
                    ? 'correct'
                    : 'wrong'
                  : ''
              } ${showResult && option === currentQ.correctAnswer ? 'correct' : ''}`}
              onClick={() => handleAnswerSelect(option)}
              disabled={selectedAnswer !== null}
            >
              {option}
            </button>
          ))}
        </div>

        {/* Feedback after selecting answer */}
        {showResult && (
          <div className="result-feedback">
            {selectedAnswer === currentQ.correctAnswer ? (
              <div className="correct-feedback">
                <span className="emoji">🎉</span>
                <p>Awesome! You got it right!</p>
              </div>
            ) : (
              <div className="wrong-feedback">
                <span className="emoji">💪</span>
                <p>Oops! Correct answer: {currentQ.correctAnswer}</p>
              </div>
            )}
          </div>
        )}
        </>
        )}
      </div>
      {showCamera && (
        <aside className="quiz-camera" aria-label="Camera preview">
          <EmotionDetector
            questionId={answerTimes.length}
            submitSignal={submitSignal}
            onFinalEmotion={(emo) => setEmotion(normalizeEmotion(emo))}
          />
        </aside>
      )}
      </div>
    </div>
  );
};

export default QuizPage;
