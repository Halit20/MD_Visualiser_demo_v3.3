import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './WelcomeAboardPage.module.css';

interface WelcomeAboardPageProps {
  onComplete?: () => void;
}

export default function WelcomeAboardPage({ onComplete }: WelcomeAboardPageProps) {
  const navigate = useNavigate();

  const handleDashboard = () => {
    if (onComplete) {
      onComplete();
    }
    navigate('/platform');
  };

  return (
    <AuthLayout gradientAngle="121.93deg">
      <div className={styles.confettiContainer}>
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className={styles.confetti} />
        ))}
      </div>

      <motion.div 
        className={styles.welcomeContainer}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className={styles.leftSide}>
          <div className={styles.logo}>
            <img src="https://www.figma.com/api/mcp/asset/082c5ade-cf15-449f-8da4-f70d5836e17f" alt="LGS Logo" />
          </div>

          <h1>All Set! Welcome Aboard! 🎉</h1>
          <p className={styles.subtitle}>Your account is ready to go. You're now part of a growing community of healthcare professionals using data-driven pain assessment.</p>

          <div className={styles.checklistBox}>
            <div className={styles.checklistTitle}>What You Can Do Now</div>
            <div className={styles.checklistItem}>
              <img src="https://www.figma.com/api/mcp/asset/25a138e6-5510-465b-92fb-292087bb0aa2" alt="Check" />
              <span>Upload and visualize patient pain reports</span>
            </div>
            <div className={styles.checklistItem}>
              <img src="https://www.figma.com/api/mcp/asset/25a138e6-5510-465b-92fb-292087bb0aa2" alt="Check" />
              <span>Track treatment progress with analytics</span>
            </div>
            <div className={styles.checklistItem}>
              <img src="https://www.figma.com/api/mcp/asset/25a138e6-5510-465b-92fb-292087bb0aa2" alt="Check" />
              <span>Collaborate with your team securely</span>
            </div>
            <div className={styles.checklistItem}>
              <img src="https://www.figma.com/api/mcp/asset/25a138e6-5510-465b-92fb-292087bb0aa2" alt="Check" />
              <span>Generate comprehensive patient reports</span>
            </div>
          </div>

          <button className={styles.dashboardButton} onClick={handleDashboard}>
            Go to Dashboard
          </button>

          <p className={styles.helpText}>
            Need help getting started? <a href="#">View Quick Start Guide</a>
          </p>
        </div>

        <div className={styles.rightSide}>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>1,500+</div>
            <div className={styles.statLabel}>Healthcare Professionals</div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statNumber}>200+</div>
            <div className={styles.statLabel}>Medical Facilities</div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statNumber}>50k+</div>
            <div className={styles.statLabel}>Patient Assessments</div>
          </div>
        </div>
      </motion.div>
    </AuthLayout>
  );
}
