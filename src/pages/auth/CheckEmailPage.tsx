import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './CheckEmailPage.module.css';

export default function CheckEmailPage() {
  const navigate = useNavigate();

  const handleResend = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate('/reset-password');
  };

  return (
    <AuthLayout gradientAngle="121.93deg">
      <div className={styles.checkEmailContainer}>
        <div className={styles.logo}>
          <img src="https://www.figma.com/api/mcp/asset/81e5d34f-0552-4253-99b7-28463e56866b" alt="LGS Logo" />
        </div>

        <div className={styles.iconWrapper}>
          <img src="https://www.figma.com/api/mcp/asset/860e4de1-eff8-4acc-aa9a-ca924975de50" alt="Email Icon" />
        </div>

        <div className={styles.headerSection}>
          <h1>Check Your Email</h1>
          <p>We've sent password reset instructions to <strong>doctor@hospital.com</strong></p>
        </div>

        <div className={styles.resendText}>
          Didn't receive the email? <a href="#" onClick={handleResend}>Resend</a>
        </div>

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
