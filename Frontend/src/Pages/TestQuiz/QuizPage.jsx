// 📁 src/Pages/TestQuiz/QuizPage.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import {getGeneratedQuestions} from '../../services/aiService';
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

  const user_id = localStorage.getItem('userId') || 'unknown_user';

  const aiPools = useRef(new Map());
  const aiPending = useRef(new Set());
  const usedAIQuestions = useRef(new Set());
  const requestVersion = useRef(0);

  // Prefetch generic math content and retain the original database as a fallback.
  const fetchNextQuestion = useCallback(async (difficulty) => {
    const version = ++requestVersion.current;
    const level = ({easy:1,medium:3,hard:5})[difficulty] || 1;
    const key = String(age)+':'+level;
    const pool = aiPools.current.get(key) || [];
    const generated = pool.shift();
    if (generated) usedAIQuestions.current.add(generated.question);
    if (pool.length === 0 && !aiPending.current.has(key)) {
      aiPending.current.add(key);
      getGeneratedQuestions(age, level).then(data=>{
        aiPools.current.set(key,(data.questions || []).filter(q=>typeof q.question==='string' && Number.isSafeInteger(q.answer) && q.answer>0 && !usedAIQuestions.current.has(q.question)));
      }).catch(()=>{}).finally(()=>aiPending.current.delete(key));
    }
    try {
      let formatted;
      if (generated) {
        const options = [generated.answer, generated.answer+1, generated.answer+2, generated.answer+3];
        for (let i=options.length-1;i>0;i--) {
          const j=Math.floor(Math.random()*(i+1));
          [options[i],options[j]]=[options[j],options[i]];
        }
        formatted = {question:generated.question.replace(/\s*=\s*\?\s*$/, ''),options,correctAnswer:generated.answer,difficulty,source:generated.source};
      } else {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/quiz?difficulty=${difficulty}&count=1`);
        const q = res.data[0] || res.data.questions?.[0];
        if (!q) throw new Error('No question received');
        formatted = {question:q.question,options:q.options,correctAnswer:q.answer,difficulty:q.difficulty};
      }
      if (version !== requestVersion.current) return;

      setQuestions([formatted]);
      setSelectedAnswer(null);
      setShowResult(false);
      setQuestionStartTime(Date.now());
      setEmotion('detecting');
      setSubmitSignal(null);
    } catch (err) {
      console.error('❌ Error fetching quiz:', err);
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

  // Show loading state while fetching question
  if (questions.length === 0) {
    return (
      <div className="loading">
        <div className="loading-content">
          <h2>🎯 Loading Questions...</h2>
          <p>Get ready for your math adventure!</p>
        </div>
      </div>
    );
  }

  const currentQ = questions[0];

  return (
    <div className="quiz-page">
      {/* Emotion Detector Camera Feed */}
      {showCamera && (
        <div
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            width: '180px',
            zIndex: 1000,
          }}
        >
          <EmotionDetector
            questionId={answerTimes.length}
            submitSignal={submitSignal}
            onFinalEmotion={(emo) => setEmotion(normalizeEmotion(emo))}
          />
        </div>
      )}

      {/* Header with player info and progress */}
      <div className="quiz-header">
        <div className="player-info">
          <span className="player-name">👋 Hi {name}!</span>
          <span className="difficulty-badge">
            Level: <span className="difficulty-level">{nextDifficulty}</span>
          </span>
          <span className="score">Score: {score}</span>
        </div>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${((answerTimes.length + 1) / 10) * 100}%` }}
          ></div>
          <span className="progress-text">Question {answerTimes.length + 1} of 10</span>
        </div>
      </div>

      {/* Question and Options */}
      <div className="question-container">
        <div className="question">
          <h2 className="question-text">{currentQ.question} = ?</h2>
          {['openai','ollama','groq'].includes(currentQ.source) && <small>AI-generated practice</small>}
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
      </div>
    </div>
  );
};

export default QuizPage;
