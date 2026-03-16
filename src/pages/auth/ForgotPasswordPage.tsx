import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './ForgotPasswordPage.module.css';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Demo successful submission
    navigate('/check-email');
  };

  return (
    <AuthLayout gradientAngle="121.93deg">
      <div className={styles.forgotContainer}>
        <div className={styles.logo}>
          <img src="https://www.figma.com/api/mcp/asset/81e5d34f-0552-4253-99b7-28463e56866b" alt="LGS Logo" />
        </div>

        <div className={styles.iconWrapper}>
          <img src="https://www.figma.com/api/mcp/asset/21a06194-ce10-43e4-8313-1f6cc57a3b4a" alt="Lock Icon" />
        </div>

        <div className={styles.headerSection}>
          <h1>Forgot Password?</h1>
          <p>No worries! Enter your email address and we'll send you instructions to reset your password.</p>
        </div>

        <form className={styles.formSection} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label className={styles.inputLabel} htmlFor="email">Email Address</label>
            <input 
              type="email" 
              id="email" 
              className={styles.inputField} 
              placeholder="doctor@hospital.com"
              required
            />
          </div>

          <button type="submit" className={styles.submitButton}>Send Reset Instructions</button>
        </form>

        <div className={styles.backLink}>
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Login
          </a>
        </div>
      </div>
    </AuthLayout>
  );
}
