import React, { useState } from "react";
import styles from "../Styles/LoginPage.module.css"; // 🎨 Importing CSS Module for scoped styling

import { useNavigate } from "react-router-dom";       // 🚀 Hook to navigate programmatically

import axios from "axios";                            // 🔗 For making HTTP requests

const Login = () => {

  // 🧠 Managing local state for form inputs

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "",
  });

  const navigate = useNavigate();                      // 📍 Used to navigate to different pages

  // 🔙 Navigate back to homepage
  const handleBack = () => {
    navigate("/");
  };

  // 📝 Update form state when user types
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 🚪 Handle form submission for login
  const handleSubmit = async (e) => {
    e.preventDefault();

    const { email, password, role } = formData;

    // ⚠️ Validation: Check if all fields are filled
    if (!email || !password || !role) {
      alert("Please fill out all fields.");
      return;
    }

    try {
      // 📤 Sending login request to backend
      const res = await axios.post(
  `${process.env.REACT_APP_API_URL}/api/auth/login`,
  {
        email,
        password,
        role,
      });

      const { userId, role: loggedInRole, aiToken } = res.data;
      sessionStorage.removeItem("anvayaAiToken");
      if (aiToken) sessionStorage.setItem("anvayaAiToken", aiToken);

      // 💾 Save user session data in localStorage
      localStorage.setItem("userId", userId);
      localStorage.setItem("role", loggedInRole);

      // 🧭 Define navigation paths based on role
      const roleToPath = {
        therapist: "/therapist-dashboard",
        student: "/student-dashboard",
        admin: "/AdminDashboard",
      };

      // 📌 Navigate to the appropriate dashboard
      const targetPath = roleToPath[loggedInRole];
      targetPath ? navigate(targetPath) : alert("Invalid role from server.");
    } catch (err) {
      console.error("Login failed:", err.response?.data || err.message);

      // 🛑 Show specific message if therapist is not approved
      if (
        err.response?.data?.message === "Therapist not approved yet" ||
        err.response?.data?.message === "Therapist not approved by admin"
      ) {
        alert("Your therapist account has not been approved yet. Please wait for admin approval.");
      } else {
        // ❌ General error message
        alert("Invalid credentials or server error.");
      }
    }
  };

  return (
    <div className={styles.loginpage}>
      
      {/* 📚 Left section: Welcome message and image */}
      <div className={styles.leftsection}>
        <h2>Welcome Back!</h2>
        <p>Continue your learning journey with <b>Anvaya</b></p>
        <div className={styles.imageContainer}>
          <img src="images/loginimg.jpg" alt="Learning" />
        </div>
      </div>

      {/* 🔐 Right section: Login form */}
      <div className={styles.rightsection}>
        <button className={styles.backbtn} onClick={handleBack}>← Back to Home</button>

        <div className={styles.formcontainer}>
          <div className={styles.avatar}>A</div> {/* 👤 Avatar icon */}
          <h2>Login</h2>

          <form onSubmit={handleSubmit}>
            {/* 📧 Email field */}
            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              onChange={handleChange}
              required
            />

            {/* 🔑 Password field */}
            <label>Password *</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              onChange={handleChange}
              required
            />

            {/* 👥 Role selection */}
            <label>Login as *</label>
            <select name="role" onChange={handleChange} required>
              <option value="">Select an option</option>
              <option value="student">Student</option>
              <option value="therapist">Therapist</option>
              <option value="admin">Admin</option>
            </select>

            {/* 🚀 Submit button */}
            <button type="submit" className={styles.submitbtn}>Login</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
