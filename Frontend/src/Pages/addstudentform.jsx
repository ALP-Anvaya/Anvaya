// 📁 src/Pages/AddStudentForm.jsx

import React, { useState, useRef, useEffect } from 'react';
import '../Styles/FormCard.css';
import Webcam from 'react-webcam';
import axios from 'axios';

// TensorFlow + Face Landmark Detection model
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import {
  createDetector,
  SupportedModels
} from '@tensorflow-models/face-landmarks-detection';

const AddStudentForm = ({ onCancel, onSave }) => {
  // 📝 Form state for student details
  const [formData, setFormData] = useState({
    studentName: '',
    email: '',
    password: '',
    parentName: '',
    parentContactNumber: '',
    learningDifficulty: '',
    dateOfBirth: '',
  });

  // 🎯 Stores facial landmark points after detection
  const [facialLandmarks, setFacialLandmarks] = useState([]);

  // 📷 Refs to control webcam and canvas
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const detectorRef = useRef(null); // Holds model instance
  const animationRef = useRef(null); // Holds animation loop ID

  // 🧠 Load the face landmark detector model on mount
  useEffect(() => {
    const loadModel = async () => {
      await tf.setBackend('webgl');
      await tf.ready();
      const detector = await createDetector(SupportedModels.MediaPipeFaceMesh, {
        runtime: 'tfjs',
      });
      detectorRef.current = detector;
    };
    loadModel();
  }, []);

  // 🔁 Run detection and draw landmarks on canvas continuously
  useEffect(() => {
    const renderLoop = async () => {
      const detector = detectorRef.current;
      const video = webcamRef.current?.video;
      const canvas = canvasRef.current;
      if (!video || !canvas || !detector) return;

      // Wait until webcam video is ready
      if (video.readyState === 4) {
        const faces = await detector.estimateFaces(video);
        const ctx = canvas.getContext('2d');

        // Match canvas size with video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw facial keypoints (landmarks)
        if (faces.length > 0) {
          ctx.fillStyle = 'lime';
          for (let point of faces[0].keypoints) {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 1.5, 0, 2 * Math.PI);
            ctx.fill();
          }
        }
      }

      // Repeat the render loop
      animationRef.current = requestAnimationFrame(renderLoop);
    };

    animationRef.current = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationRef.current); // 🧹 Clean up loop
  }, []);

  // 🖊️ Handle input changes in the form
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // 📸 Capture facial landmarks from webcam feed
  const handleCapture = async () => {
    const video = webcamRef.current?.video;
    if (!video || !detectorRef.current) {
      return alert("❌ Webcam or detector not ready");
    }

    const faces = await detectorRef.current.estimateFaces(video);
    if (!faces.length) {
      return alert("❌ No face detected. Please try again.");
    }

    const landmarks = faces[0].keypoints.map(({ x, y, z }) => ({ x, y, z }));
    setFacialLandmarks(landmarks);
    alert(`✅ Landmarks captured: ${landmarks.length} points`);
  };

  // 📤 Submit form and send data to backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    const therapistId = localStorage.getItem('userId'); // 👤 Who registered this student?

    // ✅ Ensure landmarks are captured
    if (!facialLandmarks.length) {
      return alert("❌ Please capture facial landmarks before submitting.");
    }

    // 📦 Build payload to send
    const payload = {
      studentName: formData.studentName,
      email: formData.email,
      password: formData.password,
      parentName: formData.parentName,
      parentContactNumber: formData.parentContactNumber,
      learningDifficulty: [formData.learningDifficulty],
      dateOfBirth: formData.dateOfBirth,
      registeredBy: therapistId,
      facialLandmarks,
    };

    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/api/student/add`, payload);

      // ✅ Student successfully added
      if (res.data?.student) {
        onSave(res.data.student); // Notify parent component
        alert('✅ Student added successfully!');
      } else {
        alert('⚠️ Student added, but response was unexpected.');
      }

      onCancel(); // Close form
    } catch (err) {
      console.error('❌ Error adding student:', err.response?.data || err.message);
      alert('❌ Failed to add student');
    }
  };

  return (
    <div className="form-card">
      <h3>Add New Patient</h3>
      <form className="form-grid" onSubmit={handleSubmit}>
        {/* 📋 Render form inputs dynamically */}
        {[
          { label: 'Name', name: 'studentName' },
          { label: 'Email', name: 'email', type: 'email' },
          { label: 'Password', name: 'password', type: 'password' },
          { label: 'Parent Name', name: 'parentName' },
          { label: 'Parent Contact', name: 'parentContactNumber' },
          { label: 'Learning Difficulty', name: 'learningDifficulty' },
          { label: 'Date of Birth', name: 'dateOfBirth', type: 'date' }
        ].map(({ label, name, type = 'text' }) => (
          <div className="form-row" key={name}>
            <label>{label}</label>
            <input
              name={name}
              type={type}
              value={formData[name]}
              onChange={handleChange}
              required
              autoComplete={name === 'password' ? 'new-password' : 'off'}
            />
          </div>
        ))}

        {/* 📷 Webcam + Canvas for facial landmark preview */}
        <div className="form-row">
          <label>Live Facial Landmarks</label>
          <div style={{ position: 'relative', width: 250, height: 180 }}>
            <Webcam
              ref={webcamRef}
              audio={false}
              width={250}
              height={180}
              screenshotFormat="image/jpeg"
              videoConstraints={{ width: 250, height: 180, facingMode: 'user' }}
              style={{ borderRadius: '8px' }}
            />
            <canvas
              ref={canvasRef}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: 250,
                height: 180,
                pointerEvents: 'none'
              }}
            />
          </div>

          {/* 📸 Capture Button */}
          <button type="button" onClick={handleCapture} className="logout-btn" style={{ marginTop: '8px' }}>
            📸 Capture Landmarks
          </button>

          {/* ✅ Landmark capture status */}
          {facialLandmarks.length > 0 && (
            <p style={{ fontSize: '14px', marginTop: '5px' }}>
              ✅ {facialLandmarks.length} landmarks captured.
            </p>
          )}
        </div>

        {/* 🔘 Submit & Cancel buttons */}
        <div className="form-actions">
          <button type="submit" className="logout-btn">Add</button>
          <button type="button" onClick={onCancel} className="logout-btn cancel-btn">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default AddStudentForm;
