import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../Styles/StudentViewPage.css';

const StudentViewPage = () => {
  const { id } = useParams(); // 🔍 Get student ID from URL params
  const navigate = useNavigate(); // 🔁 Navigation hook
  const [student, setStudent] = useState(null); // 🧠 Student state

  // 📦 Fetch student details from backend
  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/student/${id}`);
        setStudent(res.data);
      } catch (err) {
        console.error('Error fetching student details:', err);
        alert('❌ Failed to load student details.');
        navigate('/therapist-dashboard'); // Redirect on failure
      }
    };

    fetchStudent();
  }, [id, navigate]);

  // 🕓 Format date for DOB
  const formatDate = (date) => new Date(date).toLocaleDateString('en-IN');

  // ⏳ While loading student info
  if (!student) return <div className="student-detail-container">Loading profile...</div>;

  // ✅ Main UI
  return (
    <div className="student-detail-container">
      <h2>🎓 Student Profile Overview</h2>

      <div className="detail-card">
        {/* 👤 Personal Info */}
        <h3>👤 Personal Information</h3>
        <p><strong>Full Name:</strong> {student.studentName}</p>
        <p><strong>Date of Birth:</strong> {formatDate(student.dateOfBirth)}</p>
        <p><strong>Email Address:</strong> {student.email}</p>

        {/* 👪 Parent Info */}
        <h3>👪 Parent Information</h3>
        <p><strong>Parent's Name:</strong> {student.parentName}</p>
        <p><strong>Parent Contact No:</strong> {student.parentContactNumber}</p>

        {/* 📚 Learning Profile */}
        <h3>📚 Learning Information</h3>
        <p><strong>Learning Difficulty:</strong> {student.learningDifficulty.join(', ')}</p>
      </div>

      {/* 🔙 Go back */}
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back to Dashboard
      </button>
    </div>
  );
};

export default StudentViewPage;
