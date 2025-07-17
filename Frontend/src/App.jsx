import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';

/* ✨ Lazy-loaded Components ✨ 
   These components will load **only when needed**, improving the performance of the app!
*/
const HomePage = lazy(() => import('./Pages/HomePage'));
const Login = lazy(() => import('./auth/LoginPage'));
const TherapistDashboard = lazy(() => import('./Pages/TherapistDashboard'));
const StudentDashboard = lazy(() => import('./Pages/StudentDashboard'));
const ActivityManager = lazy(() => import('./Pages/ActivityManager'));
const AdminDashboard = lazy(() => import('./Pages/AdminDashboard'));
const TestGame = lazy(() => import('./Pages/TestGame'));
const StartPage = lazy(() => import('./Pages/TestQuiz/StartPage'));
const QuizPage = lazy(() => import('./Pages/TestQuiz/QuizPage'));
const ResultsPage = lazy(() => import('./Pages/TestQuiz/ResultsPage'));
const LearningGame = lazy(() => import('./Pages/LearningGame/LearningGame'));
const FocusMasterGame = lazy(() => import('./Pages/focusmastergame/focusmastergame'));
const StudentViewPage = lazy(() => import('./Pages/StudentViewPage'));
const ReportPage = lazy(() => import('./Pages/ReportPage'));

function App() {
  return (
    // 🌐 Router wraps the entire application to enable client-side routing
    <Router>

      {/* ⏳ Suspense is used to show a fallback (loading) while lazy components are being fetched */}
      <Suspense fallback={<div>Loading... ⌛</div>}>

        <Routes>

          {/* 🏠 Home Page */}
          <Route path="/" element={<HomePage />} />

          {/* 🔐 Login Page */}
          <Route path="/login" element={<Login />} />

          {/* 👩‍⚕️ Therapist Dashboard */}
          <Route path="/therapist-dashboard" element={<TherapistDashboard />} />

          {/* 👦 Student Dashboard */}
          <Route path="/student-dashboard" element={<StudentDashboard />} />

          {/* 📝 Activity Manager (for specific student) */}
          <Route path="/activity/:studentId" element={<ActivityManager />} />

          {/* 🧑‍💼 Admin Dashboard */}
          <Route path="/AdminDashboard" element={<AdminDashboard />} />

          {/* 🎮 Test Game */}
          <Route path="/game" element={<TestGame />} />
          <Route path="/game/test" element={<TestGame />} />

          {/* ❓ Quiz Pages */}
          <Route path="/quiz2" element={<StartPage />} />           {/* 🎬 Quiz Start */}
          <Route path="/quiz2/start" element={<QuizPage />} />      {/* 🧠 Quiz In Progress */}
          <Route path="/quiz2/result" element={<ResultsPage />} />  {/* 🏁 Quiz Results */}

          {/* 📚 Learning Game */}
          <Route path="/learning-game" element={<LearningGame />} />

          {/* 🎯 Focus Master Game */}
          <Route path="/game/focus-master" element={<FocusMasterGame />} />

          {/* 👁️ Student View Page */}
          <Route path="/student/:id" element={<StudentViewPage />} />

          {/* 📊 Report Page */}
          <Route path="/report/:id" element={<ReportPage />} />

        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
