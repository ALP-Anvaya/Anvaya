import React from 'react';

/**
 * 🌀 AnvayaLogo Component
 * -------------------------
 * This is a reusable circular logo component for the "Anvaya" app.
 * It displays a centered 'A' inside a styled circle.
 *
 * Props:
 * - className (optional): Allows additional custom styling to be passed from parent.
 */

const AnvayaLogo = ({ className }) => (
  <div
    // 📦 Bootstrap utility classes + custom className for flexibility
    className={`d-flex align-items-center justify-content-center bg-primary text-white rounded-circle ${className}`}
    
    // 🎨 Inline styling for fixed dimensions, bold text, and readable font size
    style={{
      width: '40px',
      height: '40px',
      fontWeight: 'bold',
      fontSize: '18px'
    }}
  >
    {/* 🔠 Logo Text */}
    A
  </div>
);

export default AnvayaLogo;
