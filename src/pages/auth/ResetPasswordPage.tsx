import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './ResetPasswordPage.module.css';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    navigate('/login');
  };

  const reqLength = password.length >= 8;
  const reqUpper = /[A-Z]/.test(password);
  const reqNumber = /[0-9]/.test(password);
  const reqSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const metCount = [reqLength, reqUpper, reqNumber, reqSpecial].filter(Boolean).length;
  
  let strengthClass = styles.weak;
  let strengthText = 'Weak';
  
  if (metCount > 1 && metCount <= 3) {
    strengthClass = styles.medium;
    strengthText = 'Medium';
  } else if (metCount === 4) {
    strengthClass = styles.strong;
    strengthText = 'Strong';
  }

  return (
    <AuthLayout gradientAngle="114.58deg">
      <div className={styles.resetContainer}>
        <div className={styles.logo}>
          <img src="https://www.figma.com/api/mcp/asset/81e5d34f-0552-4253-99b7-28463e56866b" alt="LGS Logo" />
        </div>

        <div className={styles.iconWrapper}>
          <img src="https://www.figma.com/api/mcp/asset/74e6c8df-a7ca-4da5-910b-391f4821b631" alt="Key Icon" />
        </div>

        <div className={styles.headerSection}>
          <h1>Reset Password</h1>
          <p>Create a new secure password for your account.</p>
        </div>

        <form className={styles.formSection} onSubmit={handleSubmit}>
          {/* Create Password */}
          <div className={styles.inputGroup}>
            <label className={styles.inputLabel} htmlFor="password">Create Password</label>
            <div className={styles.inputWrapper}>
              <input 
                type={showPassword ? 'text' : 'password'} 
                id="password" 
                className={styles.inputField} 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div className={styles.passwordToggle} onClick={() => setShowPassword(!showPassword)}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Password Strength */}
          <div className={styles.strengthSection}>
            <div className={styles.strengthHeader}>
              <span className={styles.strengthLabel}>Password Strength</span>
              <span className={`${styles.strengthText} ${strengthClass}`}>{strengthText}</span>
            </div>
            <div className={styles.progressBarBg}>
              <div className={`${styles.progressBarFill} ${strengthClass}`}></div>
            </div>
          </div>

          {/* Password Requirements */}
          <div className={styles.passwordRequirements}>
            <div className={`${styles.requirement} ${reqLength ? styles.met : ''}`}>At least 8 characters</div>
            <div className={`${styles.requirement} ${reqUpper ? styles.met : ''}`}>One uppercase letter</div>
            <div className={`${styles.requirement} ${reqNumber ? styles.met : ''}`}>One number</div>
            <div className={`${styles.requirement} ${reqSpecial ? styles.met : ''}`}>One special character</div>
          </div>

          {/* Confirm Password */}
          <div className={styles.inputGroup}>
            <label className={styles.inputLabel} htmlFor="confirmPassword">Confirm Password</label>
            <div className={styles.inputWrapper}>
              <input 
                type={showConfirmPassword ? 'text' : 'password'} 
                id="confirmPassword" 
                className={styles.inputField} 
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <div className={styles.passwordToggle} onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
            </div>
          </div>

          <button type="submit" className={styles.submitButton}>Reset Password</button>
        </form>
      </div>
    </AuthLayout>
  );
}
