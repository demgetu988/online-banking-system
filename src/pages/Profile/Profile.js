import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const account = JSON.parse(localStorage.getItem('account'));
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('account');
    navigate('/login');
  };

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2>👤 Profile Information</h2>
        
        <div className="profile-info">
          <div className="info-group">
            <label>Full Name:</label>
            <p>{user?.name}</p>
          </div>

          <div className="info-group">
            <label>Email Address:</label>
            <p>{user?.email}</p>
          </div>

          <div className="info-group">
            <label>Phone Number:</label>
            <p>{user?.phone || 'Not provided'}</p>
          </div>

          <div className="info-group">
            <label>Account Number:</label>
            <p>{account?.accountNumber}</p>
          </div>

          <div className="info-group">
            <label>Current Balance:</label>
            <p className="balance">${account?.balance?.toLocaleString()}</p>
          </div>

          <div className="info-group">
            <label>Member Since:</label>
            <p>{new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <button onClick={() => setShowLogoutModal(true)} className="logout-button">
          Logout from Account
        </button>

        {/* Logout Confirmation Modal */}
        {showLogoutModal && (
          <div className="logout-modal" onClick={() => setShowLogoutModal(false)}>
            <div className="logout-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="logout-modal-icon">🚪</div>
              <h3>Ready to Leave?</h3>
              <p>Are you sure you want to logout?</p>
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
      </div>
    </div>
  );
};

export default Profile;