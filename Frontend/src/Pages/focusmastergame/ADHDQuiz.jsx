import React, { useState } from 'react';
import { Play, Volume2, CheckCircle, RotateCcw } from 'lucide-react';
import Celebration from './Celebration';
import Timer from './Timer';
import { adhdQuestions } from './data/questions';

const ADHDQuiz = ({ onComplete }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showEncouragement, setShowEncouragement] = useState(false);
  const [results, setResults] = useState([]);
  const [isComplete, setIsComplete] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [startTime] = useState(Date.now()); // ⏱️ Quiz start timestamp
  const [setCurrentTime] = useState(0); // 🕒 Used for live time tracking (updated via Timer)
  const [questionStartTime, setQuestionStartTime] = useState(Date.now()); // ⏳ Start time per question

  // 🔊 Play question audio using Web Speech API or fallback to oscillator
  const playSound = async () => {
    setAudioPlaying(true);
    const currentQ = adhdQuestions[currentQuestion];

    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // Stop any ongoing speech

        const utterance = new SpeechSynthesisUtterance(currentQ.soundDescription);
        utterance.rate = 0.7;
        utterance.pitch = 1.3;
        utterance.volume = 1;

        const voices = window.speechSynthesis.getVoices();
        if (voices.length === 0) {
          await new Promise(resolve => {
            window.speechSynthesis.onvoiceschanged = resolve; // Wait for voices
            setTimeout(resolve, 1000); // Fallback wait
          });
        }

        const updatedVoices = window.speechSynthesis.getVoices();
        const preferredVoice = updatedVoices.find(voice =>
          voice.name.toLowerCase().includes('female') ||
          voice.name.toLowerCase().includes('google') ||
          voice.lang.startsWith('en-US')
        ) || updatedVoices[0]; // 🎙️ Choose best voice or fallback

        if (preferredVoice) utterance.voice = preferredVoice;

        utterance.onend = () => setAudioPlaying(false); // 🔚 Reset audio state on end
        utterance.onerror = () => {
          setAudioPlaying(false);
          playFallbackSound(); // ⚠️ On error, fallback to oscillator
        };

        window.speechSynthesis.speak(utterance); // 🔊 Speak the sound description
        return;
      }
    } catch (error) {
      console.log('Speech synthesis failed:', error);
    }

    playFallbackSound(); // 🧩 Use oscillator as a final backup
  };

  const playFallbackSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      const currentQ = adhdQuestions[currentQuestion];
      const soundType = currentQ.soundDescription.toLowerCase();

      // 🎼 Adjust pitch/tone based on keyword
      if (soundType.includes('meow')) {
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.3);
      } else if (soundType.includes('woof')) {
        oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.4);
      } else if (soundType.includes('beep')) {
        oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
      } else if (soundType.includes('tick')) {
        oscillator.frequency.setValueAtTime(1200, audioContext.currentTime);
      } else {
        oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // Default A tone
      }

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);

      setTimeout(() => setAudioPlaying(false), 500); // ⏹️ Reset after sound
    } catch (error) {
      console.log('Audio Context failed:', error);
      setTimeout(() => setAudioPlaying(false), 2000); // Just wait visually
    }
  };

  const selectAnswer = (answerIndex) => {
    setSelectedAnswer(answerIndex); // 🟦 Mark selected option
  };

  const checkAnswer = () => {
    const isCorrect = selectedAnswer === adhdQuestions[currentQuestion].correctAnswer;
    const questionTime = Math.floor((Date.now() - questionStartTime) / 1000); // 🕒 Time spent

    const questionResult = {
      question: adhdQuestions[currentQuestion],
      userAnswer: selectedAnswer,
      correct: isCorrect,
      timeSpent: questionTime,
      attempts: results.filter(r => r.question.id === adhdQuestions[currentQuestion].id).length + 1
    };

    setResults([
      ...results.filter(r => r.question.id !== adhdQuestions[currentQuestion].id),
      questionResult
    ]); // ✅ Overwrite older attempts

    if (isCorrect) {
      setShowCelebration(true); // 🎉 Show success animation
      setTimeout(() => {
        setShowCelebration(false);
        if (currentQuestion < adhdQuestions.length - 1) {
          setCurrentQuestion(currentQuestion + 1); // ➡️ Go to next question
          setSelectedAnswer(null);
          setQuestionStartTime(Date.now());
        } else {
          completeQuiz(); // 🏁 End quiz
        }
      }, 2000);
    } else {
      setShowEncouragement(true); // 💪 Show motivational feedback
      setTimeout(() => {
        setShowEncouragement(false);
        setSelectedAnswer(null); // Reset selection
      }, 2000);
    }
  };

  const completeQuiz = () => {
    const totalTime = Math.floor((Date.now() - startTime) / 1000);
    const correctAnswers = results.filter(r => r.correct).length;
    const totalAttempts = results.reduce((sum, r) => sum + r.attempts, 0);
    const averageTimePerQuestion = results.reduce((sum, r) => sum + r.timeSpent, 0) / results.length;

    const finalResults = {
      quizType: 'adhd',
      totalQuestions: adhdQuestions.length,
      correctAnswers,
      totalAttempts,
      totalTime,
      averageTimePerQuestion,
      averageAttempts: totalAttempts / results.length,
      score: correctAnswers,
      accuracy: (correctAnswers / adhdQuestions.length) * 100,
      difficulty: adhdQuestions[0].difficulty,
      timeCompleted: new Date().toISOString(),
      detailedResults: results
    };

    setIsComplete(true);
    onComplete(finalResults); // 📤 Pass results to parent
  };

  const currentQ = adhdQuestions[currentQuestion]; // 🧠 Current question object

  return (
    <div className="quiz-container adhd-quiz">
      <div className="quiz-header">
        <div className="quiz-title-row">
          <h2>Sound Detective Challenge</h2>
          <Timer 
            isRunning={!isComplete}
            onTimeUpdate={setCurrentTime} // ⏲️ Live timer updates
          />
        </div>

        {/* 🔄 Visual progress bar */}
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${((currentQuestion + 1) / adhdQuestions.length) * 100}%` }}
          ></div>
        </div>

        {/* 📊 Basic quiz stats */}
        <div className="quiz-stats">
          <span>Question {currentQuestion + 1} of {adhdQuestions.length}</span>
          <span>Score: {results.filter(r => r.correct).length}</span>
        </div>
      </div>

      <div className="question-section">
        <div className="audio-section">
          <div className="audio-player">
            <div className="sound-icon">
              <Volume2 size={64} className={audioPlaying ? 'playing' : ''} />
            </div>
            <h3>{currentQ.instruction}</h3>
            <button 
              className={`play-btn ${audioPlaying ? 'playing' : ''}`}
              onClick={playSound}
              disabled={audioPlaying} // 🔒 Prevent spam clicking
            >
              <Play size={24} />
              {audioPlaying ? 'Playing...' : 'Play Sound'}
            </button>
          </div>

          <div className="sound-description">
            <p>🎵 {currentQ.soundDescription}</p>
            <div className="difficulty-badge">{currentQ.difficulty}</div>
          </div>
        </div>

        <div className="answers-section">
          <h3>Choose the correct answer:</h3>
          <div className="answer-options">
            {currentQ.options.map((option, index) => (
              <button
                key={index}
                className={`answer-option ${selectedAnswer === index ? 'selected' : ''}`}
                onClick={() => selectAnswer(index)}
              >
                <div className="option-content">
                  <span className="option-emoji">{option.emoji}</span>
                  <span className="option-text">{option.text}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="quiz-actions">
            <button 
              className="action-btn replay-btn"
              onClick={playSound}
            >
              <RotateCcw size={20} />
              Play Again
            </button>

            <button 
              className="action-btn check-btn"
              onClick={checkAnswer}
              disabled={selectedAnswer === null} // 🔒 Disable until selection
            >
              <CheckCircle size={20} />
              Check Answer
            </button>
          </div>
        </div>
      </div>

      {/* 🎉 Conditional feedback overlays */}
      {showCelebration && (
        <Celebration 
          message="Fantastic listening! You got it!"
          type="success"
        />
      )}

      {showEncouragement && (
        <Celebration 
          message="Good try! Listen again and you'll get it!"
          type="encouragement"
        />
      )}
    </div>
  );
};

export default ADHDQuiz;
