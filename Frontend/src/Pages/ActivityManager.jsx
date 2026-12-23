// 📁 src/Pages/ActivityManager.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../Styles/ActivityManager.css';

const ActivityManager = ({ student }) => {
  // 🧠 State to store which activities are enabled for this student
  const [activityStatus, setActivityStatus] = useState({});
  const [saveMsg, setSaveMsg] = useState(''); // ✅ Temporary message shown after saving

  // 🔄 Fetch activity preferences when component mounts or student changes
  useEffect(() => {
    if (!student?._id) return; // ⛔ Don’t fetch if no student is selected

    const fetchActivityStatus = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/activity/status/${student._id}`);

        // ✅ Expected backend response: { enabled: [1, 4] }
        const enabledIds = res.data.enabled || [];

        // 🔁 Map numerical IDs to activity keys used in frontend
        const idToActivityKey = {
          1: 'quiz1',
          2: 'quiz2',
          3: 'game1',
          4: 'game2'
        };

        // 👇 Create object: { quiz1: true, quiz2: false, ... }
        const statusObj = {};
        Object.entries(idToActivityKey).forEach(([id, key]) => {
          statusObj[key] = enabledIds.includes(Number(id));
        });

        setActivityStatus(statusObj); // 🟢 Update UI based on backend data
      } catch (error) {
        console.error('❌ Error fetching activity status:', error);
      }
    };

    fetchActivityStatus();
  }, [student]);

  // ✅ Called when a toggle switch is flipped
  const handleToggle = async (activityKey, checked) => {
    if (!student) return;

    try {
      // 📤 Send new status to backend
      await axios.post(`${process.env.REACT_APP_API_URL}/api/activity/set-status`, {
        user_id: student._id,
        activityKey,
        status: checked,
      });

      // 🔄 Update UI immediately for responsiveness
      setActivityStatus((prev) => ({
        ...prev,
        [activityKey]: checked,
      }));

      // ✅ Show save confirmation message
      setSaveMsg('✔ Preference updated');
      setTimeout(() => setSaveMsg(''), 2000); // ⏳ Auto-clear after 2s
    } catch (error) {
      console.error('❌ Error updating activity status:', error);
    }
  };

  // 📋 List of all available activities
  const activities = [
    { key: 'quiz1', label: 'Word Scramble Adventure' },
    { key: 'quiz2', label: 'Number Adventure' },
    { key: 'game1', label: 'Math Ninja' },
    { key: 'game2', label: 'Focus Master' },
  ];

  if (!student) return (
    <div className="activity-manager-container anvaya-activity-scope">
      <h3>Activity Manager</h3>
      <p>Select a patient from the therapist dashboard to manage their activities.</p>
    </div>
  );

  return (
    <div className="activity-manager-container anvaya-activity-scope">
      <h3>{student.studentName}'s Activities</h3>

      <div className="activity-section">
        {activities.map((activity) => (
          <div className="activity-toggle" key={activity.key}>
            <label>{activity.label}</label>

            {/* 🔘 Toggle Switch */}
            <label className="switch">
              <input
                type="checkbox"
                checked={!!activityStatus[activity.key]} // 👈 Ensures it's always boolean
                onChange={(e) => handleToggle(activity.key, e.target.checked)} // 🔄 Update backend
              />
              <span className="slider round"></span>
            </label>
          </div>
        ))}

        {/* ✅ Show save confirmation */}
        {saveMsg && <p className="save-msg">{saveMsg}</p>}
      </div>
    </div>
  );
};

export default ActivityManager;
