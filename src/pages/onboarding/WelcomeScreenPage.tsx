import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './WelcomeScreenPage.module.css';

interface WelcomeScreenPageProps {
  onComplete?: () => void;
}

export default function WelcomeScreenPage({ onComplete }: WelcomeScreenPageProps) {
  const navigate = useNavigate();

  const features = [
    {
      icon: 'https://www.figma.com/api/mcp/asset/480af7b7-c3ba-45bf-8444-d1bfb3130b89',
      title: 'Visual Pain Tracking',
      description: 'Intuitive heat maps on anatomical models for precise localization.'
    },
    {
      icon: 'https://www.figma.com/api/mcp/asset/96633ffe-4175-4246-bd56-e8948a898337',
      title: 'Progress Analytics',
      description: 'Track effectiveness over time with comprehensive analytics.'
    },
    {
      icon: 'https://www.figma.com/api/mcp/asset/d7eed453-b5be-438e-b800-21864f76e39b',
      title: 'Team Collaboration',
      description: 'Share insights securely and collaborate on treatment plans.'
    }
  ];

  const handleGetStarted = () => {
    navigate('/onboarding-tutorial');
  };

  const handleSkip = () => {
    if (onComplete) {
      onComplete();
    }
    navigate('/platform');
  };

  return (
    <AuthLayout gradientAngle="114.58deg">
      <motion.div 
        className={styles.welcomeContainer}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className={styles.logoWrapper}>
          <img src="https://www.figma.com/api/mcp/asset/18fe0dc9-0e9f-4c63-868f-8f03fd4c7cd2" alt="LGS Logo" />
        </div>

        <div className={styles.headerSection}>
          <h1>Welcome to LGS Medical Pain Visualizer</h1>
          <p>Transform patient pain assessments into actionable insights with our advanced visualization platform.</p>
        </div>

        <div className={styles.cardsSection}>
          <div className={styles.featureCards}>
            {features.map((feature, index) => (
              <motion.div 
                key={index}
                className={styles.featureCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
              >
                <div className={styles.cardIcon}>
                  <img src={feature.icon} alt={feature.title} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </motion.div>
            ))}
          </div>

          <div className={styles.buttonsSection}>
            <button className={styles.btnSecondary} onClick={handleSkip}>Skip for Now</button>
            <button className={styles.btnPrimary} onClick={handleGetStarted}>Get Started</button>
          </div>
        </div>
      </motion.div>
    </AuthLayout>
  );
}
