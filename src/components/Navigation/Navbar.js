import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';

const Navbar = ({ isLoggedIn, user }) => {
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useTheme();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('account');
    localStorage.removeItem('rememberedEmail');
    navigate('/login');
  };

  return (
    <>
      <nav className={`navbar ${darkMode ? 'dark' : ''}`}>
        <div className="nav-container">
          <div className="nav-logo">
            <Link to="/">🏦 Online Banking</Link>
          </div>
          
          {isLoggedIn ? (
            <div className="nav-links">
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/transfer">Transfer</Link>
              <Link to="/transactions">Transactions</Link>
              <Link to="/deposit">Deposit</Link>
              <Link to="/bill-payment">Bill Pay</Link>
              <Link to="/scheduled-transfers">Scheduled</Link>
              <Link to="/profile">Profile</Link>
              <button onClick={toggleDarkMode} className="theme-btn">
                {darkMode ? '☀️' : '🌙'}
              </button>
              <button onClick={() => setShowLogoutModal(true)} className="nav-logout-btn">
                🚪 Logout
              </button>
            </div>
          ) : (
            <div className="nav-links">
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>
          )}
        </div>
      </nav>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="logout-modal" onClick={() => setShowLogoutModal(false)}>
          <div className="logout-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="logout-modal-icon">🚪</div>
            <h3>Ready to Leave?</h3>
            <p>Are you sure you want to logout from your account?</p>
            <div className="logout-modal-buttons">
              <button 
                onClick={() => setShowLogoutModal(false)} 
                className="cancel-logout-btn"
              >
                Cancel
              </button>
              <button 
                onClick={handleLogout} 
                className="confirm-logout-btn"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;