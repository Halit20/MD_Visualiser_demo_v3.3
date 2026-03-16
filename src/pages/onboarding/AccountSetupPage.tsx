import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './AccountSetupPage.module.css';

interface AccountSetupPageProps {
  onComplete?: () => void;
}

export default function AccountSetupPage({ onComplete }: AccountSetupPageProps) {
  const navigate = useNavigate();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [members, setMembers] = useState<string[]>(['']);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfileImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddMember = () => {
    setMembers([...members, '']);
  };

  const handleRemoveMember = (index: number) => {
    const newMembers = [...members];
    newMembers.splice(index, 1);
    setMembers(newMembers);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/welcome-aboard');
  };

  const handleSkip = () => {
    navigate('/welcome-aboard');
  };

  return (
    <AuthLayout gradientAngle="121.93deg">
      <motion.div 
        className={styles.setupContainer}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div 
          className={styles.headerSection}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <h1>Complete Your Profile</h1>
          <p>Let's personalize your experience with a few details</p>
        </motion.div>

        <motion.div 
          className={styles.progressBarContainer}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <div className={styles.progressSteps}>
            <div className={`${styles.step} ${styles.completed}`}>
              <div className={styles.stepCircle}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className={styles.stepLabel}>Account</span>
            </div>
            <div className={`${styles.step} ${styles.active}`}>
              <div className={styles.stepCircle}>2</div>
              <span className={styles.stepLabel}>Profile</span>
            </div>
            <div className={styles.step}>
              <div className={styles.stepCircle}>3</div>
              <span className={styles.stepLabel}>Team</span>
            </div>
          </div>
        </motion.div>

        <form id="setupForm" onSubmit={handleSubmit}>
          {/* Profile Photo Upload */}
          <motion.div 
            className={styles.profileSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <div className={styles.profileUploadWrapper}>
              <div className={styles.profilePreview}>
                {profileImage ? (
                  <img src={profileImage} alt="Profile" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                )}
              </div>
              <div className={styles.uploadBtn}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} />
              </div>
            </div>
            <p className={styles.profileHint}>Upload your profile photo (JPG, PNG • Max 5MB)</p>
          </motion.div>

          {/* Professional Information */}
          <motion.div 
            className={styles.formSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <h3 className={styles.sectionTitle}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Professional Information
            </h3>
            
            <div className={styles.formGrid}>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel} htmlFor="specialty">Medical Specialty</label>
                <select id="specialty" className={styles.inputField} required>
                  <option value="">Select specialty</option>
                  <option value="pain-management">Pain Management</option>
                  <option value="anesthesiology">Anesthesiology</option>
                  <option value="physical-therapy">Physical Therapy</option>
                  <option value="orthopedics">Orthopedics</option>
                  <option value="neurology">Neurology</option>
                  <option value="rheumatology">Rheumatology</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel} htmlFor="experience">Years of Experience</label>
                <select id="experience" className={styles.inputField} required>
                  <option value="">Select range</option>
                  <option value="0-2">0-2 years</option>
                  <option value="3-5">3-5 years</option>
                  <option value="6-10">6-10 years</option>
                  <option value="11-15">11-15 years</option>
                  <option value="16+">16+ years</option>
                </select>
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor="practice">Practice Setting</label>
              <select id="practice" className={styles.inputField} required>
                <option value="">Select setting</option>
                <option value="hospital">Hospital</option>
                <option value="private-practice">Private Practice</option>
                <option value="clinic">Clinic</option>
                <option value="research">Research Institution</option>
                <option value="academic">Academic Medical Center</option>
                <option value="other">Other</option>
              </select>
            </div>
          </motion.div>

          {/* Notification Preferences */}
          <motion.div 
            className={styles.formSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            <h3 className={styles.sectionTitle}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              Notification Preferences
            </h3>
            
            <div className={styles.checkboxGroup}>
              <div className={styles.checkboxItem}>
                <input type="checkbox" id="emailNotif" defaultChecked />
                <label htmlFor="emailNotif">Email notifications for new patient data</label>
              </div>
              <div className={styles.checkboxItem}>
                <input type="checkbox" id="progressNotif" defaultChecked />
                <label htmlFor="progressNotif">Weekly progress reports</label>
              </div>
              <div className={styles.checkboxItem}>
                <input type="checkbox" id="teamNotif" />
                <label htmlFor="teamNotif">Team collaboration updates</label>
              </div>
              <div className={styles.checkboxItem}>
                <input type="checkbox" id="marketingNotif" />
                <label htmlFor="marketingNotif">Product updates and tips</label>
              </div>
            </div>
          </motion.div>

          {/* Team Setup */}
          <motion.div 
            className={styles.formSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            <h3 className={styles.sectionTitle}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Team Setup <span style={{ color: '#999999', fontWeight: 300, fontSize: '13px' }}>(Optional)</span>
            </h3>
            
            <div className={styles.teamInvite}>
              <div className={styles.teamInviteHeader}>
                <h4>Invite Team Members</h4>
                <button type="button" className={styles.addMemberBtn} onClick={handleAddMember}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  Add Member
                </button>
              </div>
              <div>
                {members.map((member, index) => (
                  <motion.div 
                    className={styles.memberInputRow} 
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <input type="email" className={styles.inputField} placeholder="colleague@hospital.com" />
                    <button type="button" className={styles.removeBtn} onClick={() => handleRemoveMember(index)}>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div 
            className={styles.actionButtons}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
          >
            <button type="button" className={styles.btnSecondary} onClick={handleSkip}>Skip for Now</button>
            <button type="submit" className={styles.btnPrimary}>Complete Setup</button>
          </motion.div>
        </form>
      </motion.div>
    </AuthLayout>
  );
}
