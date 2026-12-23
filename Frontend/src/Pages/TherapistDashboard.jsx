// 📁 TherapistDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
  FaBars,
  FaTimes,
  FaUserGraduate,
  FaClipboardList,
  FaChartLine,
} from 'react-icons/fa';

import '../Styles/TherapistDashboard.css';
import AddStudentForm from './addstudentform';
import ActivityManager from './ActivityManager';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const TherapistDashboard = () => {
  // 🌐 Sidebar toggle
  const [toggle, setToggle] = useState(true);

  // 📄 Currently active page
  const [activePage, setActivePage] = useState('dashboard');

  // 👩‍🏫 Students under this therapist
  const [students, setStudents] = useState([]);

  // ➕ Add student form visibility
  const [showAddForm, setShowAddForm] = useState(false);

  // 🎯 Selected student for activity management
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  // 👤 Therapist profile info
  const [profile, setProfile] = useState(null);

  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');

  // 🚀 Fetch profile and students on load
  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/therapist/${userId}`);
        setProfile(res.data);
      } catch (err) {
        console.error('Error fetching therapist profile:', err);
      }
    };

    const fetchStudents = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/student/therapist/${userId}`);
        setStudents(res.data);
      } catch (err) {
        console.error('Error fetching students:', err);
      }
    };

    fetchProfile();
    fetchStudents();
  }, [userId, navigate]);

  // 🔐 Logout handler
  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    sessionStorage.removeItem('anvayaAiToken');
    navigate('/');
  };

  // 🆕 Handle student add
  const handleAddStudent = (newStudent) => {
    setStudents((prev) => [...prev, newStudent]);
    setShowAddForm(false);
    alert("✅ Student added successfully!");
  };

  // ❌ Handle student removal
  const handleRemoveStudent = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to remove this student?');
    if (!confirmDelete) return;

    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}/api/student/${id}`);
      setStudents((prev) => prev.filter((s) => s._id !== id));
      alert('Student removed!');
    } catch (err) {
      console.error('Error deleting student:', err);
      alert('Failed to delete student');
    }
  };

  // 🧠 Page renderer based on `activePage` state
  const renderPage = () => {
    // Dashboard View: Summary and list of students with report button
    if (activePage === 'dashboard') {
      return (
        <div className="main-content">
          <div className="welcome">
            Welcome back, {profile ? profile.therapistName : 'Therapist'}!
          </div>
          <div className="student-cards">
            {students.map((student) => (
              <div key={student._id} className="student-card">
                <h3>{student.studentName}</h3>
                <p>Email: {student.email}</p>
                <p>Parent: {student.parentName}</p>
                <p>Difficulty: {student.learningDifficulty.join(', ')}</p>
                <button onClick={() => navigate(`/report/${student._id}`)}>
                  View Report
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Activity Manager View
    if (activePage === 'activity') {
      return (
        <div className="main-content">
          <h2>Activity Manager</h2>
          {students.length > 0 ? (
            <>
              <select
                onChange={(e) => setSelectedStudentId(e.target.value)}
                value={selectedStudentId || ''}
                style={{ marginBottom: '20px', padding: '8px', fontSize: '14px' }}
              >
                <option value="">Select a patient</option>
                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.studentName}
                  </option>
                ))}
              </select>

              {selectedStudentId ? (
                <ActivityManager
                  student={students.find((s) => s._id === selectedStudentId)}
                />
              ) : (
                <p>Please select a patient to manage their activities.</p>
              )}
            </>
          ) : (
            <p>No student data available.</p>
          )}
        </div>
      );
    }

    // Student Details View with Add/Remove buttons
    if (activePage === 'students') {
      return (
        <div className="main-content">
          <h2>Patient Details</h2>
          <button
            onClick={() => setShowAddForm(true)}
            className="logout-btn"
            style={{ marginBottom: '20px' }}
          >
            Add Patient
          </button>

          {showAddForm && (
            <AddStudentForm
              onCancel={() => setShowAddForm(false)}
              onSave={handleAddStudent}
            />
          )}

          <div className="student-cards">
            {students.map((student) => (
              <div key={student._id} className="student-card">
                <h3>{student.studentName}</h3>
                <p>Email: {student.email}</p>
                <p>Parent: {student.parentName}</p>
                <p>Difficulty: {student.learningDifficulty.join(', ')}</p>

                <button onClick={() => navigate(`/student/${student._id}`)}>
                  View Details
                </button>

                <button
                  onClick={() => handleRemoveStudent(student._id)}
                  style={{ background: 'red', marginTop: '8px' }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="dashboard-wrapper">
      {/* 📂 Sidebar toggle button */}
      <div className="toggle-control" onClick={() => setToggle(!toggle)}>
        {toggle ? <FaTimes /> : <FaBars />}
      </div>

      {/* 🧭 Sidebar Navigation */}
      <aside className={`sidebar ${toggle ? '' : 'collapsed'}`}>
        <ul>
          <li onClick={() => setActivePage('dashboard')}>
            <FaChartLine className="nav-icon" />
            {toggle && <span>Dashboard</span>}
          </li>
          <li onClick={() => setActivePage('activity')}>
            <FaClipboardList className="nav-icon" />
            {toggle && <span>Activity Manager</span>}
          </li>
          <li onClick={() => setActivePage('students')}>
            <FaUserGraduate className="nav-icon" />
            {toggle && <span>Patient Details</span>}
          </li>
        </ul>
      </aside>

      {/* 🖥️ Main section */}
      <main className={`main-section ${toggle ? '' : 'collapsed'}`}>
        <header className="navbar">
          <div className="logo-text">Anvaya</div>
          <div className="right-nav">
            <span>{profile ? profile.therapistName : 'Loading...'}</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        {/* 🧾 Render main content based on selected section */}
        {renderPage()}
      </main>
    </div>
  );
};

export default TherapistDashboard;
