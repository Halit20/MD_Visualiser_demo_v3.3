import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import styles from './EmailVerificationPage.module.css';

export default function EmailVerificationPage() {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [seconds, setSeconds] = useState(60);
  const navigate = useNavigate();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (seconds > 0) {
      const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [seconds]);

  const handleInput = (index: number, value: string) => {
    const newCode = [...code];
    newCode[index] = value.replace(/[^0-9]/g, '');
    setCode(newCode);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6).replace(/[^0-9]/g, '');
    const newCode = [...code];
    pastedData.split('').forEach((char, i) => {
      if (i < 6) newCode[i] = char;
    });
    setCode(newCode);
    if (pastedData.length === 6) {
      inputRefs.current[5]?.focus();
    } else {
      inputRefs.current[pastedData.length]?.focus();
    }
  };

  const handleVerify = () => {
    if (code.join('').length === 6) {
      navigate('/email-verified');
    } else {
      alert('Please enter all 6 digits');
    }
  };

  const handleResend = (e: React.MouseEvent) => {
    e.preventDefault();
    setSeconds(60);
    alert('Verification code resent! (Demo)');
  };

  return (
    <AuthLayout gradientAngle="114.58deg">
      <div className={styles.verificationContainer}>
        <div className={styles.logo}>
          <img src="https://www.figma.com/api/mcp/asset/81e5d34f-0552-4253-99b7-28463e56866b" alt="LGS Logo" />
        </div>

        <div className={styles.iconWrapper}>
          <img src="https://www.figma.com/api/mcp/asset/770e87d7-77a0-4b26-9909-62cbd94a42c2" alt="Email Icon" />
        </div>

        <div className={styles.headerSection}>
          <h1>Verify Your Email</h1>
          <p>We've sent a 6-digit verification code to<br/><strong>doctor@hospital.com</strong></p>
        </div>

        <div className={styles.codeInputs}>
          {code.map((digit, index) => (
            <input
              key={index}
              ref={el => inputRefs.current[index] = el}
              type="text"
              className={styles.codeBox}
              maxLength={1}
              value={digit}
              onChange={(e) => handleInput(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={index === 0 ? handlePaste : undefined}
              autoFocus={index === 0}
            />
          ))}
        </div>

        <button className={styles.verifyButton} onClick={handleVerify}>Verify Email</button>

        <div className={styles.resendText}>
          Didn't receive the code?<br/>
          {seconds === 0 ? (
            <span className={styles.resendLink} onClick={handleResend}>Resend Code</span>
          ) : (
            <span className={styles.countdown}>Resend in {seconds}s</span>
          )}
        </div>

        <a href="#" className={styles.changeEmail} onClick={(e) => e.preventDefault()}>Change Email Address</a>
      </div>
    </AuthLayout>
  );
}
