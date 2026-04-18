import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Navbar from './components/Navigation/Navbar';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';
import Dashboard from './pages/Dashboard/Dashboard';
import Transfer from './pages/Transactions/Transfer';
import Transactions from './pages/Transactions/Transactions';
import Deposit from './pages/Transactions/Deposit';
import BillPayment from './pages/Transactions/BillPayment';
import ScheduledTransfer from './pages/Transactions/ScheduledTransfer';
import Profile from './pages/Profile/Profile';
import './styles/Banking.css';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    
    if (token && userData) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    } else if (rememberedEmail) {
      // Auto-fill email in login form (handled in Login component)
    }
  }, []);

  const setAuth = (status) => {
    setIsLoggedIn(status);
    if (status) {
      const userData = localStorage.getItem('user');
      setUser(JSON.parse(userData));
    }
  };

  const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (!token) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  return (
    <ThemeProvider>
      <Router>
        <div className="App">
          <Navbar isLoggedIn={isLoggedIn} user={user} />
          <Routes>
            <Route path="/login" element={<Login setAuth={setAuth} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/transfer" element={<ProtectedRoute><Transfer /></ProtectedRoute>} />
            <Route path="/transactions" element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
            <Route path="/deposit" element={<ProtectedRoute><Deposit /></ProtectedRoute>} />
            <Route path="/bill-payment" element={<ProtectedRoute><BillPayment /></ProtectedRoute>} />
            <Route path="/scheduled-transfers" element={<ProtectedRoute><ScheduledTransfer /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
};

export default App;