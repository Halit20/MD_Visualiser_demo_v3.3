import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Platform from './pages/Platform';
import LoginPage from './pages/auth/LoginPage';
import RegistrationPage from './pages/auth/RegistrationPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import CheckEmailPage from './pages/auth/CheckEmailPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import EmailVerificationPage from './pages/auth/EmailVerificationPage';
import EmailVerifiedPage from './pages/auth/EmailVerifiedPage';
import WelcomeScreenPage from './pages/onboarding/WelcomeScreenPage';
import WelcomeAboardPage from './pages/onboarding/WelcomeAboardPage';
import AccountSetupPage from './pages/onboarding/AccountSetupPage';
import OnboardingTutorialPage from './pages/onboarding/OnboardingTutorialPage';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={() => setIsAuthenticated(true)} />} />
        <Route path="/register" element={<RegistrationPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/check-email" element={<CheckEmailPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<EmailVerificationPage />} />
        <Route path="/email-verified" element={<EmailVerifiedPage />} />
        <Route path="/welcome" element={<WelcomeScreenPage onComplete={() => setIsAuthenticated(true)} />} />
        <Route path="/onboarding-tutorial" element={<OnboardingTutorialPage onComplete={() => setIsAuthenticated(true)} />} />
        <Route path="/account-setup" element={<AccountSetupPage onComplete={() => setIsAuthenticated(true)} />} />
        <Route path="/welcome-aboard" element={<WelcomeAboardPage onComplete={() => setIsAuthenticated(true)} />} />
        
        <Route 
          path="/platform" 
          element={isAuthenticated ? <Platform /> : <Navigate to="/login" replace />} 
        />
        
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
