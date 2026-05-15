// 📁 src/pages/TestGame.jsx
import React, { useState } from "react";
import axios from "axios";
import StartScreen from "./TestGame/StartScreen";
import GameScreen from "./TestGame/GameScreen";
import ReportScreen from "./TestGame/ReportScreen";
import "../Styles/TestGame.css";

// 🧠 Total number of questions per game session
const TOTAL_QUESTIONS = 10;

// 🧠 Normalize emotion if it's missing or returns 'Error'
const normalizeEmotion = (emotion) =>
  !emotion || emotion === "Error" ? "Unknown" : emotion;

const TestGame = () => {
  // 🎮 Game state management
  const [gameState, setGameState] = useState("start"); // 'start', 'playing', 'report'
  const [questions, setQuestions] = useState([]); // List of questions asked so far
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0); // Current question index
  const [results, setResults] = useState([]); // Stores performance per question
  const [score, setScore] = useState(0); // Total correct answers
  const [startTime, setStartTime] = useState(null); // Start time for timer
  const [loading, setLoading] = useState(false); // Show loading indicator
  const [error, setError] = useState(""); // Capture error messages
  const [nextDifficulty, setNextDifficulty] = useState("easy"); // Adaptive difficulty setting

  const userId = localStorage.getItem("userId") || "unknown_user";

  // ✅ Fetch one random question from the backend based on difficulty
  const fetchNextQuestion = async (difficulty) => {
    try {
      const res = await axios.get(
        `${process.env.REACT_APP_API_URL}/api/questions/game?difficulty=${difficulty}`
      );

      // Check and normalize response
      const allQuestions = Array.isArray(res.data)
        ? res.data
        : res.data.questions || [];

      if (!allQuestions.length)
        throw new Error("No questions received from backend.");

      // Pick a random question
      const nextQ =
        allQuestions[Math.floor(Math.random() * allQuestions.length)];

      return {
        ...nextQ,
        _id: nextQ._id || `game_q${Date.now()}`,
        difficulty: nextQ.difficulty || "medium",
      };
    } catch (err) {
      console.error("❌ Error fetching next question:", err);
      setError("⚠️ Failed to load question.");
      return null;
    }
  };

  // 🎮 Called when user presses "Start Game"
  const handleStart = async () => {
    setLoading(true);
    setError("");

    const firstQ = await fetchNextQuestion(nextDifficulty);

    if (firstQ) {
      setQuestions([firstQ]);
      setCurrentQuestionIndex(0);
      setGameState("playing");
      setStartTime(Date.now());
    } else {
      setError("⚠️ Could not start game.");
    }

    setLoading(false);
  };

  // ✅ Handle user's answer and adaptive feedback
  const handleAnswer = async (
    isCorrect,
    userAnswer,
    timeTaken,
    emotion
  ) => {
    const currentQuestion = questions[currentQuestionIndex];
    const cleanEmotion = normalizeEmotion(emotion);

    // Store result locally
    const result = {
      isCorrect,
      userAnswer,
      correctAnswer: currentQuestion?.word || "N/A",
      timeTaken,
      emotion: cleanEmotion,
      question: currentQuestion,
    };

    setResults((prev) => [...prev, result]);

    if (isCorrect) setScore((prev) => prev + 1);

    // 🧠 Get new difficulty level based on answer & emotion
    let newLevel = currentQuestion.difficulty;
    try {
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/submit-attempt`,
        {
          user_id: userId,
          timeTaken,
          emotion: cleanEmotion,
          isCorrect,
          difficulty: currentQuestion.difficulty,
        }
      );
      newLevel = res.data.nextDifficulty;
      setNextDifficulty(newLevel);
    } catch (err) {
      console.error("❌ Failed to save attempt:", err);
    }

    // ➡️ Proceed to next question or show results
    if (currentQuestionIndex + 1 < TOTAL_QUESTIONS) {
      const nextQ = await fetchNextQuestion(newLevel);
      if (nextQ) {
        setQuestions((prev) => [...prev, nextQ]);
        setCurrentQuestionIndex((prev) => prev + 1);
      } else {
        setError("⚠️ Failed to load next question.");
      }
    } else {
      setGameState("report");
    }
  };

  // 🔄 Restart game to initial state
  const handleRestart = () => {
    setGameState("start");
    setQuestions([]);
    setResults([]);
    setScore(0);
    setCurrentQuestionIndex(0);
    setStartTime(null);
    setError("");
    setNextDifficulty("easy");
  };

  // 🔄 Conditional UI rendering
  if (loading) return <div className="loading-text">⏳ Loading question...</div>;
  if (error) return <div className="error-text">{error}</div>;

  switch (gameState) {
    case "start":
      return <StartScreen onStart={handleStart} />;
    case "playing":
      const question = questions[currentQuestionIndex];
      return (
        <GameScreen
          question={question}
          questionNumber={currentQuestionIndex + 1}
          totalQuestions={TOTAL_QUESTIONS}
          onAnswer={handleAnswer}
          startTime={startTime}
        />
      );
    case "report":
      return (
        <ReportScreen
          results={results}
          score={score}
          totalQuestions={TOTAL_QUESTIONS}
          onRestart={handleRestart}
        />
      );
    default:
      return null;
  }
};

export default TestGame;
