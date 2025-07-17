import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react'; // 🕒 Clock icon

const Timer = ({ isRunning, onTimeUpdate }) => {
  const [time, setTime] = useState(0); // ⏱ Holds elapsed time in seconds

  useEffect(() => {
    let interval = null;

    if (isRunning) {
      // ✅ Start timer when isRunning is true
      interval = setInterval(() => {
        setTime(prevTime => {
          const newTime = prevTime + 1;

          // 📤 Send updated time to parent if handler exists
          if (typeof onTimeUpdate === 'function') {
            onTimeUpdate(newTime);
          }

          return newTime;
        });
      }, 1000);
    } else if (!isRunning && time !== 0) {
      // 🛑 Pause or stop timer
      clearInterval(interval);
    }

    // 🔄 Cleanup interval on unmount or update
    return () => clearInterval(interval);
  }, [isRunning, time, onTimeUpdate]);

  // ⏳ Format seconds as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="timer-display">
      <Clock size={20} />
      <span className="timer-text">{formatTime(time)}</span>
    </div>
  );
};

// ✅ Provide a default handler to avoid undefined errors
Timer.defaultProps = {
  onTimeUpdate: () => {},
};

export default Timer;
