import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from 'recharts';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import '../Styles/ReportPages.css';
import AiTherapistReport from '../components/AiTherapistReport';

// Mapping emotions to scores for visualization
const emotionScoreMap = {
  happy: 5,
  surprised: 4,
  neutral: 3,
  sad: 2,
  angry: 1,
  fearful: 1,
  disgusted: 1,
};

const ReportPage = () => {
  // UI state
  const [selectedRecommendation, setSelectedRecommendation] = useState('');
  const [notes, setNotes] = useState('');
  const [latestNote, setLatestNote] = useState('');

  // Data state
  const [studentData, setStudentData] = useState(null);
  const [emotionChartData, setEmotionChartData] = useState([]);
  const [averageScore, setAverageScore] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [quizPerformanceData, setQuizPerformanceData] = useState([]);
  const [gamePerformanceData, setGamePerformanceData] = useState([]);

  const navigate = useNavigate();
  const { id } = useParams(); // student ID from route

  // 🔹 Fetch student basic info
  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/student/${id}`);
        setStudentData(res.data);
      } catch (err) {
        console.error('Error fetching student:', err);
      }
    };
    if (id) fetchStudent();
  }, [id]);

  // 🔹 Fetch emotion tracking data for line chart
  useEffect(() => {
    const fetchEmotionalData = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/report/emotion/${id}`);
        const transformed = res.data.map((entry) => ({
          day: entry.date,
          value: emotionScoreMap[entry.emotion] || 3,
        }));
        setEmotionChartData(transformed);
      } catch (err) {
        console.error('Error fetching emotional chart:', err);
      }
    };
    if (id) fetchEmotionalData();
  }, [id]);

  // 🔹 Fetch stats like average score and total time
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/report/stats/${id}`);
        setAverageScore(res.data.averageScore || 0);
        setTotalTime(res.data.totalSeconds || 0);
      } catch (err) {
        console.error('Error fetching stats:', err);
      }
    };
    if (id) fetchStats();
  }, [id]);

  // 🔹 Fetch detailed performance for quiz and games
  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/report/performance/${id}`);
        setQuizPerformanceData(res.data.quizPerformance || []);
        setGamePerformanceData(res.data.gamePerformance || []);
      } catch (err) {
        console.error('Error fetching game & quiz performance:', err);
      }
    };
    if (id) fetchPerformance();
  }, [id]);

  // 🔹 Fetch latest recommendation (difficulty + therapist notes)
  useEffect(() => {
    const fetchRecommendation = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/recommendation/${id}`);
        setSelectedRecommendation(res.data.recommendation || '');
        setLatestNote(res.data.notes || '');
      } catch (err) {
        console.error('Error fetching recommendation:', err);
      }
    };
    if (id) fetchRecommendation();
  }, [id]);

  // 🔸 Save therapist recommendation + notes
  const handleSaveRecommendation = async () => {
    if (!selectedRecommendation) {
      return alert('Please select a recommendation.');
    }

    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/api/recommendation/save`, {
        user_id: id,
        recommendation: selectedRecommendation,
        notes: notes,
      });
      alert('Recommendation saved!');
      setLatestNote(notes); // update latest note after save
      setNotes('');
    } catch (err) {
      console.error('Error saving recommendation:', err);
      alert('Failed to save recommendation');
    }
  };

  // 🔸 Format time (seconds → HH:MM format)
  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hrs}h ${mins}m`;
  };

  return (
    <div className="report-page">
      {/* 🔷 Header */}
      <div className="report-header">
        <div>
          <h2>
            <span className="label-title">Patient Report:</span>{' '}
            <span className="highlight-text">
              {studentData?.studentName || 'Loading...'}
            </span>
          </h2>
          <p className="subtext">
            <span className="label-title">Learning Difficulty:</span>{' '}
            <strong className="highlight-text">
              {studentData?.learningDifficulty?.join(', ') || 'Loading...'}
            </strong>
          </p>
        </div>
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </div>

      {/* 🔷 Emotional Analysis Chart */}
      <section className="section-card">
        <h3>Emotional Analysis</h3>
        <p className="status">Based on recent quiz/game activity</p>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={emotionChartData}>
            <XAxis dataKey="day" />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#993366"
              strokeWidth={3}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </section>

      {/* 🔷 Quick Stats */}
      <div className="stats-row">
        <div className="mini-card">
          <p className="label">Average Score</p>
          <p className="value">{averageScore}</p>
        </div>
        <div className="mini-card">
          <p className="label">Time Spent</p>
          <p className="value">{formatTime(totalTime)}</p>
        </div>
      </div>

      {/* 🔷 Quiz and Game Performance Charts */}
      <div className="chart-row">
        {/* Quiz Performance */}
        <div className="section-card">
          <h3>Quiz Performance (Last 30 Days)</h3>
          {quizPerformanceData.length === 0 ? (
            <p>No quiz data available</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart
                  data={quizPerformanceData.map((q) => ({
                    name: q.name,
                    value: Number(q.averageScore),
                  }))}
                >
                  <XAxis dataKey="name" />
                  <Tooltip />
                  <Bar dataKey="value" fill="#82ca9d" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <ul className="performance-summary">
                {quizPerformanceData.map((q, i) => (
                  <li key={i}>
                    <strong>{q.name}</strong> — Avg Score: {q.averageScore}, Plays: {q.totalPlays}, Time: {formatTime(q.totalTime)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Game Performance */}
        <div className="section-card">
          <h3>Game Performance (Last 30 Days)</h3>
          {gamePerformanceData.length === 0 ? (
            <p>No game data available</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart
                  data={gamePerformanceData.map((g) => ({
                    name: g.name,
                    value: Number(g.averageScore),
                  }))}
                >
                  <XAxis dataKey="name" />
                  <Tooltip />
                  <Bar dataKey="value" fill="#dba5cc" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <ul className="performance-summary">
                {gamePerformanceData.map((g, i) => (
                  <li key={i}>
                    <strong>{g.name}</strong> — Avg Score: {g.averageScore}, Plays: {g.totalPlays}, Time: {formatTime(g.totalTime)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <AiTherapistReport key={id} studentId={id} />

      {/* 🔷 Recommendations Section */}
      <div className="section-card">
        <h3>Recommendations</h3>

        <label htmlFor="recommendation-select">Select Recommendation</label>
        <select
          id="recommendation-select"
          className="recommendation-select"
          value={selectedRecommendation}
          onChange={(e) => setSelectedRecommendation(e.target.value)}
        >
          <option value="">Select Recommendation</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
          <option value="era">ERA</option>
        </select>

        {/* Display latest saved therapist note */}
        {latestNote && (
          <div className="note-display-box">
            <strong>Latest Note:</strong>
            <p>{latestNote}</p>
          </div>
        )}

        <textarea
          placeholder="Add notes for the therapist"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <button className="save-btn" onClick={handleSaveRecommendation}>
          Save Recommendation
        </button>
      </div>
    </div>
  );
};

export default ReportPage;
