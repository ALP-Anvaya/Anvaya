// HomePage.jsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AOS from 'aos'; // Animate On Scroll library
import 'aos/dist/aos.css'; // AOS styles
import AnvayaLogo from './AnvayaLogo';
import '../Styles/HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();

  // Initialize AOS animation library on mount
  useEffect(() => {
    AOS.init({ duration: 1000 }); // animations will take 1 second
  }, []);

  // 💡 Feature cards shown in the Features section
  const features = [
    {
      image: '/images/aipoweredadaptation.jpg',
      title: 'AI-Powered Adaptation',
      description: 'Transformer models analyze facial expressions to personalize learning in real-time.'
    },
    {
      image: '/images/therapist oversight.jpg',
      title: 'Therapist Oversight',
      description: 'Therapists guide learning while AI handles personalized delivery.'
    },
    {
      image: '/images/progressAnalytics.jpg',
      title: 'Progress Analytics',
      description: 'Track emotions, engagement, and learning outcomes with data-driven dashboards.'
    },
    {
      image: '/images/emotionalintelligence.jpg',
      title: 'Emotional Intelligence',
      description: 'Ensure every learning moment is positive and emotionally aware.'
    },
    {
      image: '/images/safelearningenvironment.jpg',
      title: 'Safe Learning',
      description: 'COPPA-compliant, secure environment for children with learning difficulties.'
    },
    {
      image: '/images/Interactivegames.jpg',
      title: 'Interactive Games',
      description: 'Games that adjust difficulty based on individual behavior and emotion.'
    }
  ];

  return (
    <div>
      {/* 🔝 Navigation Bar */}
      <nav className="navbar navbar-expand-lg navbar-light bg-light sticky-top shadow-sm">
        <div className="container">
          {/* Logo and Brand */}
          <button className="navbar-brand d-flex align-items-center btn btn-link p-0 text-decoration-none" onClick={() => navigate('/')}>  
            <AnvayaLogo className="me-2" />
            <span className="fw-bold fs-4">Anvaya</span>
          </button>

          {/* Desktop Nav Links */}
          <div className="d-none d-lg-flex ms-auto align-items-center gap-4">
            <a href="#about" className="nav-link fw-semibold">About</a>
            <a href="#features" className="nav-link fw-semibold">Features</a>
            <button className="btn btn-primary" onClick={() => navigate('/login')}>Login</button>
          </div>
        </div>
      </nav>

      {/* 🎯 Hero Section */}
      <section className="hero-section py-5">
        <div className="container">
          <div className="row align-items-center">
            {/* Hero Image */}
            <div className="col-md-6 text-center" data-aos="fade-right">
              <img 
                src="/images/besidesl.jpg" 
                alt="Home Banner" 
                className="img-fluid custom-img"
                style={{ width: '500px', height: '500px', objectFit: 'cover' }}
              />
            </div>

            {/* Hero Text Content */}
            <div className="col-md-6" data-aos="fade-left">
              <h1 className="display-5 fw-bold mb-3">Personalized Education for Every Child</h1>
              <p className="lead mb-4">
                Anvaya’s Adaptive Learning Path uses facial expression analysis and in-game behavior to craft a learning journey that suits every child's emotional and cognitive needs.
              </p>
              <button 
                className="btn btn-primary d-flex align-items-center gap-2" 
                onClick={() => navigate("/login")}
              >
                Start Learning
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 👩‍🏫 About Section */}
      <section id="about" className="about-section py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6 text-center about-text mx-auto" data-aos="fade-bottom">
              <h2 className="fw-bold mb-3">Transforming Education for Children with Learning Difficulties</h2>
              <p className="text-muted">
                Traditional educational methods often fall short in addressing the diverse needs of children with learning difficulties. Anvaya bridges this gap by using advanced AI to understand each child's unique emotional and behavioral patterns.
              </p>
              <p className="text-muted">
                Our transformer-based models analyze facial expressions and gameplay behaviors in real-time, creating adaptive learning paths that maintain engagement while adhering to therapeutic goals.
              </p>
              <p className="text-muted fw-bold">COPPA Compliant</p>
              <p className="text-muted fw-bold">Therapist Approved</p>
            </div>
          </div>
        </div>
      </section>

      {/* 🧩 Features Section */}
      <section id="features" className="py-5 bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Powerful Features</h2>
            <p className="text-muted">Combining AI with therapist expertise for optimal learning</p>
          </div>

          {/* Feature Cards */}
          {features.map((f, i) => (
            <div 
              key={i} 
              className={`row align-items-center mb-5 ${i % 2 !== 0 ? 'flex-md-row-reverse' : ''}`} 
              data-aos={i % 2 === 0 ? 'fade-right' : 'fade-left'}
            >
              {/* Image */}
              <div className="col-md-6 text-center">
                <img 
                  src={f.image} 
                  alt={f.title} 
                  className="img-fluid"
                  style={{ width: '300px', height: '300px', objectFit: 'cover' }}
                />
              </div>

              {/* Text */}
              <div className="col-md-6">
                <h4 className="fw-bold mb-2">{f.title}</h4>
                <p className="text-muted">{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 📜 Footer Section */}
      <footer className="footer-section text-dark text-center py-4">
        <div className="container">
          <p className="mb-1 fw-semibold">Empowering Every Child's Learning Journey</p>
          <p className="small mb-0">&copy; 2025 Anvaya. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
