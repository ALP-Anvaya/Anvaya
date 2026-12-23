import React, { useState, useEffect } from 'react';
import { FaBars, FaTimes, FaGamepad } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../Styles/StudentDashboard.css';

// 🗺️ Move outside component
const idToTitle = {
  1: "Word Scramble Adventure",
  2: "Number Adventure",
  3: "Math Ninja",
  4: "Focus Master"
};

const StudentDashboard = () => {
  // Sidebar toggle
  const [toggle, setToggle] = useState(true);

  // Student profile
  const [profile, setProfile] = useState(null);

  // Enabled games
  const [enabledList, setEnabledList] = useState([]);

  const navigate = useNavigate();

  // 🎮 Game configurations
  const gamesList = [
    {
      id: 1,
      title: "Word Scramble Adventure",
      route: "/game/test",
      tags: ["Letter recognition", "Spelling"],
    },
    {
      id: 2,
      title: "Number Adventure",
      route: "/quiz2",
      tags: ["Basic arithmetic", "Problem solving"],
    },
    {
      id: 3,
      title: "Math Ninja",
      route: "/learning-game",
      tags: ["Basic arithmetic", "Problem solving"],
    },
    {
      id: 4,
      title: "Focus Master",
      route: "/game/focus-master",
      tags: ["Sustained attention", "Selective attention"],
    },
  ];

  useEffect(() => {
    const fetchProfileAndStatus = async () => {
      const userId = localStorage.getItem('userId');

      if (!userId || userId === 'null' || userId === 'undefined') {
        navigate('/');
        return;
      }

      try {
        const [profileRes, activityRes] = await Promise.all([
          axios.get(`${process.env.REACT_APP_API_URL}/api/student/${userId}`),
          axios.get(`${process.env.REACT_APP_API_URL}/api/activity/status/${userId}`)
        ]);

        setProfile(profileRes.data);

        const enabledTitles = (activityRes.data.enabled || [])
          .map((id) => idToTitle[id])
          .filter(Boolean);

        setEnabledList(enabledTitles);

      } catch (err) {
        console.error('❌ Error fetching profile:', err);
      }
    };

    fetchProfileAndStatus();

  }, [navigate]);

  // rest of your component remains SAME

  // 🔓 Handle logout
  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    sessionStorage.removeItem('anvayaAiToken');
    navigate('/');
  };

  return (
    <div className="dashboard-wrapper">
      {/* 📱 Sidebar toggle icon */}
      <div className="toggle-control" onClick={() => setToggle(!toggle)}>
        {toggle ? <FaTimes /> : <FaBars />}
      </div>

      {/* 📚 Sidebar navigation */}
      <aside className={`sidebar ${toggle ? '' : 'collapsed'}`}>
        <div className="logo-container">{toggle ? "Anvaya" : "A"}</div>
        <ul>
          <li>
            <FaGamepad className="nav-icon" />
            {toggle && <span>Games</span>}
          </li>
        </ul>
      </aside>

      {/* 🧠 Main Content Area */}
      <main className={`main-section ${toggle ? '' : 'collapsed'}`}>
        {/* 🔹 Top Navbar */}
        <header className="navbar">
          <span className="logo-text">Student Dashboard</span>
          <div className="right-nav">
            <span>{profile ? profile.studentName : 'Loading...'}</span>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </header>

        {/* 👋 Welcome Message */}
        <h2 className="welcome">
          Welcome, {profile ? profile.studentName : 'Student'}!
        </h2>

        {/* 🕹️ Game Cards */}
        <div className="student-cards">
          {gamesList.map((game) => {
            const isEnabled = enabledList.includes(game.title);

            return (
              <div
                key={game.id}
                className={`student-card ${!isEnabled ? 'locked-card' : ''}`}
              >
                <div className="card-content">
                  <h3>{game.title}</h3>
                  <div className="tags">
                    {game.tags.map((tag, i) => (
                      <span key={i} className="tag">{tag}</span>
                    ))}
                  </div>

                  {/* ▶️ Play button only if unlocked */}
                  {isEnabled && (
                    <button
                      className="play-btn"
                      onClick={() => navigate(game.route)}
                    >
                      ▶ Play Now
                    </button>
                  )}
                </div>

                {/* 🔒 Lock overlay if restricted */}
                {!isEnabled && (
                  <div className="lock-overlay">🔒 Locked by Therapist</div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
