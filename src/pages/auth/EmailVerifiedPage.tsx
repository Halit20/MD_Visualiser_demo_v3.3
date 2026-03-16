import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './EmailVerifiedPage.module.css';

export default function EmailVerifiedPage() {
  const navigate = useNavigate();

  const handleContinue = () => {
    navigate('/welcome');
  };

  return (
    <AuthLayout gradientAngle="114.58deg">
      <div className={styles.verifiedContainer}>
        <div className={styles.logo}>
          <img src="https://www.figma.com/api/mcp/asset/81e5d34f-0552-4253-99b7-28463e56866b" alt="LGS Logo" />
        </div>

        <div className={styles.iconWrapper}>
          <img src="https://www.figma.com/api/mcp/asset/f3759270-a46b-485e-ab51-ee4bc200376c" alt="Checkmark Icon" />
        </div>

        <div className={styles.headerSection}>
          <h1>Email Verified!</h1>
          <p>Your email has been successfully verified. You can now complete your account setup.</p>
        </div>

        <button className={styles.continueButton} onClick={handleContinue}>Continue to Setup</button>
      </div>
    </AuthLayout>
  );
}
