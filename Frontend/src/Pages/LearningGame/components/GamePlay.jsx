import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Heart, Star, Clock, Trophy } from 'lucide-react';
import questionService from '../services/questionService';
import {getGeneratedQuestions} from '../../../services/aiService';
import { playSound, createBubblePositions } from '../utils/gameUtils';

const GamePlay = ({
  age,
  onLevelComplete,
  onGameComplete,
  onBack,
  existingWrongAnswers = []
}) => {
  // ✅ Game State Variables
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [bubbles, setBubbles] = useState([]);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [gameStarted, setGameStarted] = useState(true);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [questionsInLevel, setQuestionsInLevel] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState([...existingWrongAnswers]);
  const [levelScore, setLevelScore] = useState(0);
  const [levelCorrect, setLevelCorrect] = useState(0);

  // 🕒 Track Time Elapsed
  useEffect(() => {
    if (!gameStarted) return;
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [gameStarted]);

  const aiQuestions = useRef([]);
  const bubbleField = useRef(null);
  const [questionLoading, setQuestionLoading] = useState(true);

  // 🧠 Generate a new question + answer options as bubbles
  const generateNewQuestion = useCallback(() => {
    const question = aiQuestions.current.shift() || questionService.getRandomQuestion(age, currentLevel) || questionService.getRandomQuestion(age, 2);
    if (!question) {
      console.error('No question available for age', age, 'level', currentLevel);
      return;
    }

    setCurrentQuestion(question);
    const answerOptions = questionService.getAnswerOptions(question);
    const bounds = bubbleField.current?.getBoundingClientRect();
    const newBubbles = createBubblePositions(answerOptions, bounds);
    setBubbles(newBubbles);
  }, [age, currentLevel]);

  useEffect(() => {
    let active = true;
    aiQuestions.current = [];
    setQuestionLoading(true);
    setBubbles([]);
    setCurrentQuestion(null);
    // Keep the existing bank available while the generic AI batch is prepared.
    let started = false;
    const start = () => {
      if (!active || started) return;
      started = true;
      clearTimeout(fallbackTimer);
      generateNewQuestion();
      setQuestionLoading(false);
    };
    const fallbackTimer = setTimeout(start, 1250);
    getGeneratedQuestions(age, currentLevel).then(data => {
      if (!active) return;
      aiQuestions.current = (data.questions || []).filter(question => questionService.validateQuestion(question));
    }).catch(()=>{}).finally(start);
    return () => { active=false; clearTimeout(fallbackTimer); };
  }, [age, currentLevel, generateNewQuestion]);

  // 🫧 Animate Bubbles Upward
  useEffect(() => {
    if (!gameStarted) return;
    const interval = setInterval(() => {
      setBubbles(prev =>
        prev.map(b => ({ ...b, y: b.y - 1.5 })).filter(b => b.y > -100)
      );
    }, 15);
    return () => clearInterval(interval);
  }, [gameStarted]);

  // 🛑 Game Over
  const handleGameEnd = useCallback(() => {
    setGameStarted(false);
    onGameComplete({
      score,
      correctAnswers,
      totalQuestions,
      timeSpent: timeElapsed,
      livesRemaining: lives,
      levelsCompleted: currentLevel - 1 + (questionsInLevel >= 5 ? 1 : 0),
      wrongAnswers
    });
  }, [
    score,
    correctAnswers,
    totalQuestions,
    timeElapsed,
    lives,
    currentLevel,
    questionsInLevel,
    wrongAnswers,
    onGameComplete
  ]);

  // 🎯 Level Completed
  const handleLevelComplete = useCallback(
    (newScore, newCorrectAnswers, newTotalQuestions, newLevelScore, newLevelCorrect) => {
      onLevelComplete({
        results: {
          score: newScore,
          correctAnswers: newCorrectAnswers,
          totalQuestions: newTotalQuestions,
          timeSpent: timeElapsed,
          livesRemaining: lives,
          currentLevel,
          levelScore: newLevelScore,
          levelCorrect: newLevelCorrect,
          levelsCompleted: currentLevel
        },
        wrongAnswers: wrongAnswers.filter(wa => wa.level === currentLevel)
      });

      setCurrentLevel(prev => prev + 1);
      setQuestionsInLevel(0);
      setLevelScore(0);
      setLevelCorrect(0);
    },
    [timeElapsed, lives, currentLevel, wrongAnswers, onLevelComplete]
  );

  // 🧩 Handle Bubbles Escaping Off-Screen
  useEffect(() => {
    const escapedBubbles = bubbles.filter(b => b.y < -50);
    if (escapedBubbles.length > 0) {
      const correctEscaped = escapedBubbles.some(b => b.isCorrect);
      if (correctEscaped && currentQuestion) {
        // Record incorrect (timeout)
        setWrongAnswers(prev => [
          ...prev,
          {
            question: currentQuestion.question,
            correctAnswer: currentQuestion.answer,
            userAnswer: 'No Answer (Time Out)',
            level: currentLevel
          }
        ]);

        // Lose life
        setLives(prev => {
          const newLives = prev - 1;
          if (newLives <= 0) handleGameEnd();
          return newLives;
        });

        playSound('wrong');

        setTotalQuestions(prev => {
          const newTotal = prev + 1;

          // Advance level or generate new question
          setQuestionsInLevel(prevLevel => {
            const newCount = prevLevel + 1;
            if (newCount >= 5) {
              if (currentLevel >= 5) {
                setTimeout(() => handleGameEnd(), 1000);
              } else {
                setTimeout(() =>
                  handleLevelComplete(score, correctAnswers, newTotal, levelScore, levelCorrect), 1000);
              }
            } else {
              setTimeout(generateNewQuestion, 1000);
            }
            return newCount;
          });

          return newTotal;
        });
      }
    }
  }, [bubbles, currentQuestion, currentLevel, score, correctAnswers, levelScore, levelCorrect, handleGameEnd, handleLevelComplete, generateNewQuestion]);

  // 🧠 Handle User Click on Bubble
  const handleBubbleClick = (bubble) => {
    playSound('bubble');

    const newTotal = totalQuestions + 1;
    const newInLevel = questionsInLevel + 1;

    setTotalQuestions(newTotal);
    setQuestionsInLevel(newInLevel);

    if (bubble.isCorrect) {
      const newScore = score + 10;
      const newLevelScore = levelScore + 10;
      const newCorrect = correctAnswers + 1;
      const newLevelCorrect = levelCorrect + 1;

      setScore(newScore);
      setLevelScore(newLevelScore);
      setCorrectAnswers(newCorrect);
      setLevelCorrect(newLevelCorrect);

      setTimeout(() => playSound('correct'), 100);
      setBubbles([]); // clear bubbles on correct

      if (newInLevel >= 5) {
        if (currentLevel >= 5) {
          setTimeout(() => handleGameEnd(), 500);
        } else {
          setTimeout(() =>
            handleLevelComplete(newScore, newCorrect, newTotal, newLevelScore, newLevelCorrect), 500);
        }
      } else {
        setTimeout(generateNewQuestion, 500);
      }
    } else {
      // ❌ Wrong Answer
      setWrongAnswers(prev => [
        ...prev,
        {
          question: currentQuestion.question,
          correctAnswer: currentQuestion.answer,
          userAnswer: bubble.answer,
          level: currentLevel
        }
      ]);

      setLives(prev => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          handleGameEnd();
        }
        return newLives;
      });

      setTimeout(() => playSound('wrong'), 100);

      if (newInLevel >= 5) {
        if (currentLevel >= 5) {
          setTimeout(() => handleGameEnd(), 500);
        } else {
          setTimeout(() =>
            handleLevelComplete(score, correctAnswers, newTotal, levelScore, levelCorrect), 500);
        }
      } else {
        // Remove wrong bubble only
        setBubbles(prev => prev.filter(b => b.id !== bubble.id));
        setTimeout(generateNewQuestion, 500);
      }
    }
  };

  // 🧮 Format Time Display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 🖥️ UI Render
  return (
    <div className="game-container">
      {/* 🧾 Header Info */}
      <div className="game-header">
        <div className="game-header-content">
          <button onClick={onBack} className="back-button">
            <ArrowLeft size={20} />
          </button>

          <div className="game-stats">
            <div className="game-stat">
              <Trophy size={18} className="text-yellow-300" />
              <span>Level {currentLevel}</span>
            </div>

            <div className="game-stat">
              <Clock size={18} />
              <span>{formatTime(timeElapsed)}</span>
            </div>

            <div className="game-stat">
              <Star size={18} className="text-yellow-300" />
              <span>{score}</span>
            </div>

            <div className="hearts-container">
              {[...Array(3)].map((_, i) => (
                <Heart
                  key={i}
                  size={20}
                  className={`heart ${i < lives ? 'heart-filled' : 'heart-empty'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {questionLoading && <p role="status" className="practice-loading">Preparing your practice questions…</p>}
      {/* ❓ Display Question */}
      {currentQuestion && (
        <div className="question-display">
          <div className="question-card">
            <h2 className="question-text">{currentQuestion.question}</h2>
            {['openai','ollama','groq'].includes(currentQuestion.source) && <small>AI-generated practice</small>}
            <p className="question-instruction">
              Slice the correct answer! ({questionsInLevel + 1}/5)
            </p>
          </div>
        </div>
      )}

      {/* 🫧 Keep the moving answer bubbles below the header and question. */}
      <div className="bubble-field" ref={bubbleField}>
      {bubbles.map((bubble) => (
        <div
          key={bubble.id}
          onClick={() => handleBubbleClick(bubble)}
          className={`bubble ${bubble.color}`}
          style={{ left: `clamp(0px, ${bubble.x}px, calc(100% - 80px))`, top: bubble.y }}
        >
          {bubble.answer}
        </div>
      ))}
      </div>
    </div>
  );
};

export default GamePlay;
