import React, { useState, useEffect } from 'react';
import '../Styles/AdminDashboard.css';
import { FaTrash, FaBars, FaCheck } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
  // 🔄 Controls sidebar collapse
  const [toggleSidebar, setToggleSidebar] = useState(false);

  // 👥 Lists of therapists
  const [pendingTherapists, setPendingTherapists] = useState([]);
  const [approvedTherapists, setApprovedTherapists] = useState([]);

  // 📝 Form data for adding a new therapist
  const [formData, setFormData] = useState({
    therapistName: '',
    email: '',
    password: ''
  });

  const navigate = useNavigate();

  // 🔄 Fetch pending and approved therapists from backend
  const fetchTherapists = async () => {
    try {
      const [pendingRes, approvedRes] = await Promise.all([
        axios.get(`${process.env.REACT_APP_API_URL}/api/therapist/admin/unapproved`),
        axios.get(`${process.env.REACT_APP_API_URL}/api/therapist/admin/approved`)
      ]);
      setPendingTherapists(pendingRes.data);
      setApprovedTherapists(approvedRes.data);
    } catch (err) {
      console.error('Error fetching therapists:', err);
    }
  };

  // 📦 Fetch therapists when component mounts
  useEffect(() => {
    fetchTherapists();
  }, []);

  // 🖊 Handle input changes in the form
  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ➕ Register a new therapist (awaiting admin approval)
  const handleAddTherapist = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/api/therapist/register`, formData);
      alert('Therapist added. Awaiting approval.');
      setFormData({ therapistName: '', email: '', password: '' }); // Clear form
      fetchTherapists(); // Refresh list
    } catch (err) {
      console.error('Error adding therapist:', err);
      alert('Failed to add therapist');
    }
  };

  // ✅ Approve a pending therapist
  const handleApprove = async (id) => {
    try {
      await axios.put(`${process.env.REACT_APP_API_URL}/api/therapist/admin/approve/${id}`);
      alert('Therapist approved!');
      fetchTherapists();
    } catch (err) {
      console.error('Approve error:', err);
      alert('Failed to approve therapist');
    }
  };

  // ❌ Delete a therapist (approved or pending)
  const handleDelete = async (id) => {
    const confirm = window.confirm('Delete this therapist?');
    if (!confirm) return;

    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}/api/therapist/admin/delete/${id}`);
      alert('Therapist deleted!');
      fetchTherapists();
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete therapist');
    }
  };

  // 🚪 Logout and clear localStorage
  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    sessionStorage.removeItem('anvayaAiToken');
    navigate('/');
  };

  return (
    <div className="dashboard-wrapper">
      {/* ☰ Sidebar toggle button */}
      <button className="toggle-control" onClick={() => setToggleSidebar(!toggleSidebar)}>
        <FaBars />
      </button>

      {/* 📌 Sidebar menu */}
      <div className={`sidebar ${toggleSidebar ? 'collapsed' : ''}`}>
        <div className="logo-container">{toggleSidebar ? 'A' : 'Anvaya'}</div>
        <ul>
          <li>
            <Link to="/AdminDashboard" style={{ textDecoration: 'none', color: '#1565c0' }}>
              <FaCheck /> {toggleSidebar ? '' : 'Dashboard'}
            </Link>
          </li>
        </ul>
      </div>

      {/* 🖥️ Main content area */}
      <div className={`main-section ${toggleSidebar ? 'collapsed' : ''}`}>
        {/* 🔝 Top navigation bar */}
        <div className="navbar">
          <span className="logo-text">Admin Dashboard</span>
          <div className="right-nav">
            <span>Welcome, Admin</span>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>

        {/* ➕ Form to add new therapist */}
        <div className="welcome">Register New Therapist</div>
        <form className="student-card register-card" onSubmit={handleAddTherapist}>
          <input
            type="text"
            name="therapistName"
            placeholder="Therapist Name"
            value={formData.therapistName}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Therapist Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Therapist Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <button type="submit">Add Therapist</button>
        </form>

        {/* 🕓 Pending therapist list with Approve/Delete options */}
        <div className="welcome">Pending Therapists</div>
        <div className="student-cards">
          {pendingTherapists.length === 0 ? (
            <p style={{ padding: '10px' }}>No pending therapists.</p>
          ) : (
            pendingTherapists.map(t => (
              <div className="student-card" key={t._id}>
                <h3>{t.therapistName}</h3>
                <p>{t.email}</p>
                <button
                  style={{ backgroundColor: 'green', color: 'white', marginBottom: '8px' }}
                  onClick={() => handleApprove(t._id)}
                >
                  <FaCheck /> Approve
                </button>
                <button onClick={() => handleDelete(t._id)} style={{ backgroundColor: 'red', color: 'white' }}>
                  <FaTrash /> Delete
                </button>
              </div>
            ))
          )}
        </div>

        {/* ✅ Approved therapist list with Delete option */}
        <div className="welcome">Approved Therapists</div>
        <div className="student-cards">
          {approvedTherapists.length === 0 ? (
            <p style={{ padding: '10px' }}>No approved therapists yet.</p>
          ) : (
            approvedTherapists.map(t => (
              <div className="student-card" key={t._id}>
                <h3>{t.therapistName}</h3>
                <p>{t.email}</p>
                <button onClick={() => handleDelete(t._id)} style={{ backgroundColor: 'red', color: 'white' }}>
                  <FaTrash /> Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
