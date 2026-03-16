import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './RegistrationPage.module.css';

export default function RegistrationPage() {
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
    // Demo successful registration
    navigate('/verify-email');
  };

  const reqLength = password.length >= 8;
  const reqUpper = /[A-Z]/.test(password);
  const reqNumber = /[0-9]/.test(password);
  const reqSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  return (
    <AuthLayout gradientAngle="114.51deg">
      <div className={styles.registrationContainer}>
        {/* LEFT SIDE */}
        <div className={styles.leftSide}>
          <div className={styles.logo}>
            <img src="https://www.figma.com/api/mcp/asset/81e5d34f-0552-4253-99b7-28463e56866b" alt="LGS Logo" />
          </div>

          <div className={styles.welcomeSection}>
            <h1>Create Your Account</h1>
            <p>Join healthcare professionals using LGS Medical Pain Visualizer.</p>
          </div>

          <form className={styles.formSection} onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor="fullName">Full Name</label>
              <input 
                type="text" 
                id="fullName" 
                className={styles.inputField} 
                placeholder="Dr. Sarah Johnson"
                required
              />
            </div>

            {/* Email & Phone */}
            <div className={styles.formRow}>
              <div className={styles.inputGroup} style={{ marginBottom: 0 }}>
                <label className={styles.inputLabel} htmlFor="email">Email</label>
                <input 
                  type="email" 
                  id="email" 
                  className={styles.inputField} 
                  placeholder="sarahjohnson@info.com"
                  required
                />
              </div>
              <div className={styles.inputGroup} style={{ marginBottom: 0 }}>
                <label className={styles.inputLabel} htmlFor="phone">Phone (Optional)</label>
                <input 
                  type="tel" 
                  id="phone" 
                  className={styles.inputField} 
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            {/* Role & Organization */}
            <div className={styles.formRow}>
              <div className={styles.inputGroup} style={{ marginBottom: 0 }}>
                <label className={styles.inputLabel} htmlFor="role">Professional Role</label>
                <select id="role" className={styles.inputField} required>
                  <option value="">Select Role</option>
                  <option value="physician">Physician</option>
                  <option value="nurse">Nurse Practitioner</option>
                  <option value="pt">Physical Therapist</option>
                  <option value="specialist">Pain Specialist</option>
                  <option value="researcher">Researcher</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className={styles.inputGroup} style={{ marginBottom: 0 }}>
                <label className={styles.inputLabel} htmlFor="organization">Organization</label>
                <input 
                  type="text" 
                  id="organization" 
                  className={styles.inputField} 
                  placeholder="Memorial Hospital"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor="password">Create Password</label>
              <div className={styles.inputWrapper}>
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  id="password" 
                  className={styles.inputField} 
                  placeholder="Minimum 8 characters"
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
              <div className={styles.passwordRequirements}>
                <div className={`${styles.requirement} ${reqLength ? styles.met : ''}`}>At least 8 characters</div>
                <div className={`${styles.requirement} ${reqUpper ? styles.met : ''}`}>One uppercase letter</div>
                <div className={`${styles.requirement} ${reqNumber ? styles.met : ''}`}>One number</div>
                <div className={`${styles.requirement} ${reqSpecial ? styles.met : ''}`}>One special character</div>
              </div>
            </div>

            {/* Confirm Password */}
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor="confirmPassword">Confirm Password</label>
              <div className={styles.inputWrapper}>
                <input 
                  type={showConfirmPassword ? 'text' : 'password'} 
                  id="confirmPassword" 
                  className={styles.inputField} 
                  placeholder="Re-enter password"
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

            {/* Terms & Conditions */}
            <div className={styles.termsCheckbox}>
              <input type="checkbox" id="terms" required />
              <label htmlFor="terms">
                I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
              </label>
            </div>

            <button type="submit" className={styles.registerButton}>Create Account</button>

            <div className={styles.divider}>
              <span>Or Register With</span>
            </div>

            <div className={styles.socialButtons}>
              <button type="button" className={styles.socialButton}>
                <img src="https://www.figma.com/api/mcp/asset/e9111bf9-0bb4-4705-a226-adccff9ce7f5" alt="Google" />
                <span>Google</span>
              </button>
              <button type="button" className={styles.socialButton}>
                <img src="https://www.figma.com/api/mcp/asset/a232719c-8a98-4c9b-a8a3-3339b6a89915" alt="Apple" />
                <span>Apple</span>
              </button>
            </div>

            <div className={styles.signinText}>
              Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>Sign In</a>
            </div>

            <div className={styles.copyright}>
              Copyright © 2026 Light Gears Solutions. <a href="#">Privacy Policy</a> | <a href="#">HIPAA Compliance</a>
            </div>
          </form>
        </div>

        {/* RIGHT SIDE */}
        <div className={styles.rightSide}>
          <div className={styles.dashboardPreview}>
            <img src="https://www.figma.com/api/mcp/asset/ee6aea86-3550-4984-9479-5a392db13da0" alt="Dashboard Preview" />
          </div>

          <div className={styles.rightText}>
            <h2>Join the future of pain assessment.</h2>
            <p>Welcome to precision pain visualization for modern healthcare professionals.</p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
