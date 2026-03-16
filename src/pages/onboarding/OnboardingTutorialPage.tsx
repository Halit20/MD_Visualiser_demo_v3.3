import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './OnboardingTutorialPage.module.css';

interface OnboardingTutorialPageProps {
  onComplete?: () => void;
}

export default function OnboardingTutorialPage({ onComplete }: OnboardingTutorialPageProps) {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = 4;

  const slides = [
    {
      icon: 'https://www.figma.com/api/mcp/asset/e84983c2-35f1-4ddb-9ac2-e001c3bc59e3',
      title: 'Upload Patient Data',
      description: 'Simply upload patient pain reports in PDF, TXT, or DOCX format. Our system processes the data automatically.'
    },
    {
      icon: 'https://www.figma.com/api/mcp/asset/4cd01d79-7f9d-4aa3-a59a-1b54b8ed4638',
      title: 'Visualize Pain Zones',
      description: 'View pain intensity mapped onto anatomical body models with color-coded heat maps for instant clarity.'
    },
    {
      icon: 'https://www.figma.com/api/mcp/asset/045698c3-8798-4caf-8706-bdf27ec751dd',
      title: 'Track Progress Over Time',
      description: 'Compare pain assessments across multiple sessions to monitor treatment effectiveness and patient outcomes.'
    },
    {
      icon: 'https://www.figma.com/api/mcp/asset/6286ff29-ad86-492b-9cfe-3122d469a428',
      title: 'Collaborate with Your Team',
      description: 'Share patient visualizations securely with colleagues and coordinate care plans in real-time.'
    }
  ];

  const dotImages = [
    'https://www.figma.com/api/mcp/asset/bcaf0dbe-08be-4ecc-9550-91353f00f07b',
    'https://www.figma.com/api/mcp/asset/0f32fb8a-a3fa-4adf-a3d5-071ac99219ef',
    'https://www.figma.com/api/mcp/asset/a329122f-a973-4f5a-b14c-e2ae65980bca',
    'https://www.figma.com/api/mcp/asset/4571e297-f1c5-49bf-bb28-2c11d8c5a132'
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && currentSlide > 0) {
        setCurrentSlide(curr => curr - 1);
      } else if (e.key === 'ArrowRight' && currentSlide < totalSlides - 1) {
        setCurrentSlide(curr => curr + 1);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentSlide]);

  const handleNext = () => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide(curr => curr + 1);
    } else {
      navigate('/account-setup');
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(curr => curr - 1);
    }
  };

  const handleSkip = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onComplete) {
      onComplete();
    }
    navigate('/platform');
  };

  return (
    <AuthLayout gradientAngle="114.58deg">
      <motion.div 
        className={styles.onboardingContainer}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <a href="#" className={styles.skipTutorial} onClick={handleSkip}>Skip Tutorial</a>

        <div className={styles.slidesWrapper}>
          <div 
            className={styles.slidesContainer} 
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {slides.map((slide, index) => (
              <div key={index} className={styles.slide}>
                <div className={styles.iconWrapper}>
                  <img src={slide.icon} alt={slide.title} />
                </div>
                <div className={styles.contentSection}>
                  <h1>{slide.title}</h1>
                  <p>{slide.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.navigation}>
          <button 
            className={`${styles.btnPrevious} ${currentSlide === 0 ? styles.disabled : ''}`} 
            onClick={handlePrev}
            disabled={currentSlide === 0}
          >
            <img src="https://www.figma.com/api/mcp/asset/29d00b9c-7287-4d7c-a419-80fddcaed067" alt="Arrow" style={{ transform: 'rotate(90deg) scaleY(-1)' }} />
            Previous
          </button>
          
          <div className={styles.progressDots}>
            <img src={dotImages[currentSlide]} alt="Progress Dots" />
          </div>

          <button className={styles.btnNext} onClick={handleNext}>
            <span>{currentSlide === totalSlides - 1 ? 'Get Started' : 'Next'}</span>
            {currentSlide < totalSlides - 1 && (
              <img src="https://www.figma.com/api/mcp/asset/50026a5d-fd3f-4d4e-b25f-0dcb0cc75d0a" alt="Arrow" style={{ transform: 'rotate(-90deg)' }} />
            )}
          </button>
        </div>
      </motion.div>
    </AuthLayout>
  );
}
