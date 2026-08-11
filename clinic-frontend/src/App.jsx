// src/App.jsx
import React, { useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

function App() {
  // التأكد من حالة تسجيل الدخول عبر فحص وجود التوكن في LocalStorage
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem('access_token')
  );

  // دالة تُستدعى فور نجاح تسجيل الدخول من صفحة Login
  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
  };

  // دالة تسجيل الخروج ومسح الـ Tokens
  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setIsLoggedIn(false);
  };

  return (
    <div>
      {!isLoggedIn ? (
        <Login onLoginSuccess={handleLoginSuccess} />
      ) : (
        <Dashboard onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;