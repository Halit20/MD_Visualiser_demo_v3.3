import React from 'react';
import styles from './AuthLayout.module.css';

export default function AuthLayout({ children, gradientAngle = '121.93deg' }: { children: React.ReactNode, gradientAngle?: string }) {
  return (
    <div 
      className={styles.authLayout} 
      style={{ 
        background: `linear-gradient(${gradientAngle}, rgb(243, 238, 234) 1.34%, rgb(242, 223, 208) 9.23%, rgb(255, 248, 245) 22.06%, rgb(250, 252, 254) 100%)` 
      }}
    >
      {children}
    </div>
  );
}
