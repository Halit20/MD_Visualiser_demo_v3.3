import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './LoginPage.module.css';

export default function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'Halit' && password === 'Halit1234') {
      onLogin();
      navigate('/platform');
    } else {
      setError('Invalid credentials. Use Halit / Halit1234');
    }
  };

  return (
    <AuthLayout gradientAngle="121.93deg">
      <motion.div 
        className={styles.loginContainer}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* LEFT SIDE */}
        <div className={styles.leftSide}>
          <motion.div 
            className={styles.logo}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <img src="https://www.figma.com/api/mcp/asset/81e5d34f-0552-4253-99b7-28463e56866b" alt="LGS Logo" />
          </motion.div>

          <motion.div 
            className={styles.welcomeSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <h1>Welcome Back, Doctor</h1>
            <p>Access your patient pain visualization dashboard.</p>
          </motion.div>

          <form className={styles.formSection} onSubmit={handleSubmit}>
            {error && <div className={styles.errorMessage}>{error}</div>}
            
            <motion.div 
              className={styles.inputGroup}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <label className={styles.inputLabel} htmlFor="email">Email Address</label>
              <input 
                type="text" 
                id="email" 
                className={styles.inputField} 
                placeholder="doctor@hospital.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </motion.div>

            <motion.div 
              className={styles.inputGroup}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <label className={styles.inputLabel} htmlFor="password">Password</label>
              <div className={styles.inputWrapper}>
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  id="password" 
                  className={styles.inputField} 
                  placeholder="***************"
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
            </motion.div>

            <motion.div 
              className={styles.optionsRow}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <div className={styles.rememberMe}>
                <input type="checkbox" id="remember" />
                <label htmlFor="remember">Remember me</label>
              </div>
              <a href="#" className={styles.forgotPassword} onClick={(e) => { e.preventDefault(); navigate('/forgot-password'); }}>Forgot Your Password?</a>
            </motion.div>

            <motion.button 
              type="submit" 
              className={styles.loginButton}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
            >
              Login to Dashboard
            </motion.button>

            <motion.div 
              className={styles.divider}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
            >
              <span>Or Login With</span>
            </motion.div>

            <motion.div 
              className={styles.socialButtons}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.5 }}
            >
              <button type="button" className={styles.socialButton}>
                <img src="https://www.figma.com/api/mcp/asset/41a778c8-f355-4c2d-983a-36f55ab64d4a" alt="Google" />
                <span>Google</span>
              </button>
              <button type="button" className={styles.socialButton}>
                <img src="https://www.figma.com/api/mcp/asset/6b2deeb2-e56d-423e-8846-43b7f71e92aa" alt="Apple" />
                <span>Apple</span>
              </button>
            </motion.div>

            <motion.div 
              className={styles.signupText}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.0, duration: 0.5 }}
            >
              Don't you have an account? <a href="#" onClick={(e) => { e.preventDefault(); navigate('/register'); }}>Sign Up</a>
            </motion.div>

            <motion.div 
              className={styles.copyright}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1, duration: 0.5 }}
            >
              Copyright © 2026 Light Gears Solutions. <a href="#">Privacy Policy</a> | <a href="#">HIPAA Compliance</a>
            </motion.div>
          </form>
        </div>

        {/* RIGHT SIDE */}
        <motion.div 
          className={styles.rightSide}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          <div className={styles.dashboardPreview}>
            <img src="https://www.figma.com/api/mcp/asset/d27eb3eb-8f45-4a2a-9449-1b803b492004" alt="Dashboard Preview" />
          </div>

          <div className={styles.rightText}>
            <h2>Visualize pain. Track progress.<br/>Transform care.</h2>
            <p>Log in to access your clinical dashboard and manage patient pain assessments.</p>
          </div>
        </motion.div>
      </motion.div>
    </AuthLayout>
  );
}
