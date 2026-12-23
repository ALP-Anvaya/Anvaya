import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import './Styles/PageLayout.css';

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

// Every route owns its CSS, including styles that remain loaded after lazy navigation.
function PageLayout({page, children}) {
  return <div className={`anvaya-page anvaya-page--${page}`}>{children}</div>;
}

function App() {
  return (
    // 🌐 Router wraps the entire application to enable client-side routing
    <Router>

      {/* ⏳ Suspense is used to show a fallback (loading) while lazy components are being fetched */}
      <Suspense fallback={<div className="anvaya-route-loading" role="status">Loading... ⌛</div>}>

        <Routes>

          {/* 🏠 Home Page */}
          <Route path="/" element={<PageLayout page="home"><HomePage /></PageLayout>} />

          {/* 🔐 Login Page */}
          <Route path="/login" element={<PageLayout page="login"><Login /></PageLayout>} />

          {/* 👩‍⚕️ Therapist Dashboard */}
          <Route path="/therapist-dashboard" element={<PageLayout page="therapist"><TherapistDashboard /></PageLayout>} />

          {/* 👦 Student Dashboard */}
          <Route path="/student-dashboard" element={<PageLayout page="student"><StudentDashboard /></PageLayout>} />

          {/* 📝 Activity Manager (for specific student) */}
          <Route path="/activity/:studentId" element={<PageLayout page="activity"><ActivityManager /></PageLayout>} />

          {/* 🧑‍💼 Admin Dashboard */}
          <Route path="/AdminDashboard" element={<PageLayout page="admin"><AdminDashboard /></PageLayout>} />

          {/* 🎮 Test Game */}
          <Route path="/game" element={<PageLayout page="word-game"><TestGame /></PageLayout>} />
          <Route path="/game/test" element={<PageLayout page="word-game"><TestGame /></PageLayout>} />

          {/* ❓ Quiz Pages */}
          <Route path="/quiz2" element={<PageLayout page="quiz-start"><StartPage /></PageLayout>} />           {/* 🎬 Quiz Start */}
          <Route path="/quiz2/start" element={<PageLayout page="quiz"><QuizPage /></PageLayout>} />      {/* 🧠 Quiz In Progress */}
          <Route path="/quiz2/result" element={<PageLayout page="quiz-results"><ResultsPage /></PageLayout>} />  {/* 🏁 Quiz Results */}

          {/* 📚 Learning Game */}
          <Route path="/learning-game" element={<PageLayout page="math-game"><LearningGame /></PageLayout>} />

          {/* 🎯 Focus Master Game */}
          <Route path="/game/focus-master" element={<PageLayout page="focus-game"><FocusMasterGame /></PageLayout>} />

          {/* 👁️ Student View Page */}
          <Route path="/student/:id" element={<PageLayout page="student-view"><StudentViewPage /></PageLayout>} />

          {/* 📊 Report Page */}
          <Route path="/report/:id" element={<PageLayout page="report"><ReportPage /></PageLayout>} />

        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
