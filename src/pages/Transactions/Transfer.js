import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { transferMoney } from '../../services/mockBankApi';

const Transfer = () => {
  const [formData, setFormData] = useState({
    transferType: 'bank',
    toAccount: '',
    amount: '',
    description: '',
    phoneNumber: '',
    platformUser: '',
    selectedBank: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const navigate = useNavigate();

  const account = JSON.parse(localStorage.getItem('account'));

  // Ethiopian Banks List
  const ethiopianBanks = [
    { id: 'cbe', name: 'Commercial Bank of Ethiopia', code: 'CBE', icon: '🏛️', color: '#0047AB' },
    { id: 'dashen', name: 'Dashen Bank', code: 'DB', icon: '🏛️', color: '#8B0000' },
    { id: 'awash', name: 'Awash Bank', code: 'AB', icon: '🏛️', color: '#FF8C00' },
    { id: 'hibret', name: 'Hibret Bank', code: 'HB', icon: '🏛️', color: '#006400' },
    { id: 'abyssinia', name: 'Abyssinia Bank', code: 'ABY', icon: '🏛️', color: '#800020' },
    { id: 'wegagen', name: 'Wegagen Bank', code: 'WB', icon: '🏛️', color: '#1E90FF' },
    { id: 'cooperative', name: 'Cooperative Bank of Oromia', code: 'CBO', icon: '🏛️', color: '#FFD700' },
    { id: 'nib', name: 'Nib International Bank', code: 'NIB', icon: '🏛️', color: '#2E8B57' },
    { id: 'zemen', name: 'Zemen Bank', code: 'ZB', icon: '🏛️', color: '#FF4500' },
    { id: 'buna', name: 'Buna International Bank', code: 'BIB', icon: '🏛️', color: '#9370DB' },
    { id: 'berhan', name: 'Berhan Bank', code: 'BB', icon: '🏛️', color: '#20B2AA' },
    { id: 'enat', name: 'Enat Bank', code: 'EB', icon: '🏛️', color: '#FF69B4' },
    { id: 'debub', name: 'Debub Global Bank', code: 'DGB', icon: '🏛️', color: '#00CED1' },
    { id: 'tsedy', name: 'Tsedy Bank', code: 'TB', icon: '🏛️', color: '#DAA520' },
    { id: 'goh', name: 'Goh Betoch Bank', code: 'GBB', icon: '🏛️', color: '#CD5C5C' },
    { id: 'amhara', name: 'Amhara Bank', code: 'AB', icon: '🏛️', color: '#4169E1' },
    { id: 'sidama', name: 'Sidama Bank', code: 'SB', icon: '🏛️', color: '#32CD32' },
    { id: 'oromia', name: 'Oromia Bank', code: 'OB', icon: '🏛️', color: '#FF6347' }
  ];

  // Digital Platforms
  const digitalPlatforms = [
    { id: 'tellbirr', name: 'Telebirr', icon: '📱', placeholder: 'Enter Telebirr phone number (09xxxxxxxx)' },
    { id: 'mpesa', name: 'M-PESA', icon: '📱', placeholder: 'Enter M-PESA phone number (09xxxxxxxx)' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleTransferTypeChange = (type) => {
    setFormData({
      ...formData,
      transferType: type,
      toAccount: '',
      phoneNumber: '',
      platformUser: '',
      selectedBank: ''
    });
    
    // Open bank modal when selecting Local Bank Transfer
    if (type === 'bank') {
      setShowBankModal(true);
    }
  };

  const handleBankSelect = (bank) => {
    setFormData({
      ...formData,
      selectedBank: bank,
      transferType: bank.id
    });
    setShowBankModal(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const amount = parseFloat(formData.amount);

    if (amount <= 0) {
      setError('Please enter a valid amount');
      setLoading(false);
      return;
    }

    if (amount > account.balance) {
      setError('Insufficient balance');
      setLoading(false);
      return;
    }

    let recipientId = '';
    let platformName = '';

    // Check if it's a digital platform
    if (formData.transferType === 'tellbirr') {
      recipientId = formData.phoneNumber;
      platformName = 'Telebirr';
      if (!recipientId.match(/^09[0-9]{8}$/)) {
        setError('Invalid Telebirr number. Must be 09xxxxxxxx format');
        setLoading(false);
        return;
      }
    } else if (formData.transferType === 'mpesa') {
      recipientId = formData.phoneNumber;
      platformName = 'M-PESA';
      if (!recipientId.match(/^09[0-9]{8}$/)) {
        setError('Invalid M-PESA number. Must be 09xxxxxxxx format');
        setLoading(false);
        return;
      }
    } else {
      // Bank transfer
      const selectedBank = ethiopianBanks.find(b => b.id === formData.transferType);
      platformName = selectedBank?.name || 'Bank Transfer';
      recipientId = formData.toAccount;
      
      if (!recipientId) {
        setError('Please enter account number');
        setLoading(false);
        return;
      }
    }

    const description = formData.description || `${platformName} transfer to ${recipientId}`;

    try {
      const response = await transferMoney(
        account.accountNumber,
        recipientId,
        amount,
        description
      );
      
      if (response.data.success) {
        const updatedAccount = { ...account, balance: response.data.newBalance };
        localStorage.setItem('account', JSON.stringify(updatedAccount));
        
        setSuccess(`✅ Successfully transferred $${amount} via ${platformName} to ${recipientId}`);
        setFormData({
          transferType: 'bank',
          toAccount: '',
          amount: '',
          description: '',
          phoneNumber: '',
          platformUser: '',
          selectedBank: ''
        });
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Transfer failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentPlatformName = () => {
    if (formData.transferType === 'tellbirr') return 'Telebirr';
    if (formData.transferType === 'mpesa') return 'M-PESA';
    const bank = ethiopianBanks.find(b => b.id === formData.transferType);
    return bank?.name || 'Select Bank';
  };

  return (
    <div className="transfer-container">
      <div className="transfer-card">
        <h2>💸 Transfer Money</h2>
        
        <div className="balance-info">
          <p>Your Balance: <strong>${account?.balance?.toLocaleString()}</strong></p>
          <p>Account Number: <strong>{account?.accountNumber}</strong></p>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}
        
        <form onSubmit={handleSubmit}>
          {/* Transfer Platforms */}
          <div className="form-group">
            <label>Select Transfer Platform:</label>
            <div className="platform-buttons">
              {/* Local Bank Transfer Button */}
              <button
                type="button"
                className={`platform-btn ${formData.transferType !== 'tellbirr' && formData.transferType !== 'mpesa' ? 'active' : ''}`}
                onClick={() => handleTransferTypeChange('bank')}
              >
                <span className="platform-icon">🏦</span>
                <span className="platform-name">Local Bank Transfer</span>
              </button>
              
              {/* Digital Platforms */}
              {digitalPlatforms.map(platform => (
                <button
                  key={platform.id}
                  type="button"
                  className={`platform-btn ${formData.transferType === platform.id ? 'active' : ''}`}
                  onClick={() => handleTransferTypeChange(platform.id)}
                >
                  <span className="platform-icon">{platform.icon}</span>
                  <span className="platform-name">{platform.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Show selected bank info */}
          {formData.transferType !== 'tellbirr' && formData.transferType !== 'mpesa' && formData.selectedBank && (
            <div className="selected-bank-info">
              <span className="bank-icon">{formData.selectedBank.icon}</span>
              <div>
                <strong>{formData.selectedBank.name}</strong>
                <small>Code: {formData.selectedBank.code}</small>
              </div>
              <button type="button" onClick={() => setShowBankModal(true)} className="change-bank-btn">
                Change
              </button>
            </div>
          )}

          {/* Dynamic fields based on transfer type */}
          {formData.transferType === 'tellbirr' || formData.transferType === 'mpesa' ? (
            <>
              <div className="form-group">
                <label>Phone Number:</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  required
                  placeholder={digitalPlatforms.find(p => p.id === formData.transferType)?.placeholder}
                />
                <small className="helper-text">Format: 09xxxxxxxx (10 digits)</small>
              </div>
              <div className="form-group">
                <label>User Name (Optional):</label>
                <input
                  type="text"
                  name="platformUser"
                  value={formData.platformUser}
                  onChange={handleChange}
                  placeholder="Enter recipient name"
                />
              </div>
            </>
          ) : (
            <div className="form-group">
              <label>Recipient Account Number:</label>
              <input
                type="text"
                name="toAccount"
                value={formData.toAccount}
                onChange={handleChange}
                required
                placeholder="Enter bank account number"
              />
            </div>
          )}

          <div className="form-group">
            <label>Amount ($):</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              required
              min="0.01"
              step="0.01"
              placeholder="Enter amount to transfer"
            />
          </div>

          <div className="form-group">
            <label>Description (Optional):</label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter transfer description"
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Processing...' : `Transfer via ${getCurrentPlatformName()}`}
          </button>
        </form>

        <div className="transfer-info">
          <h4>📌 Ethiopian Transfer Options:</h4>
          <ul>
            <li><strong>🏦 Local Bank Transfer</strong> - Transfer to any Ethiopian bank account</li>
            <li><strong>📱 Telebirr</strong> - Ethio Telecom mobile money</li>
            <li><strong>📱 M-PESA</strong> - Safaricom mobile money</li>
          </ul>
          <p className="note">💡 Note: Transfers are instant. Minimum transfer amount: $0.01</p>
        </div>
      </div>

      {/* Bank Selection Modal */}
      {showBankModal && (
        <div className="modal-overlay" onClick={() => setShowBankModal(false)}>
          <div className="bank-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="bank-modal-header">
              <h3>🏛️ Select Ethiopian Bank</h3>
              <button onClick={() => setShowBankModal(false)} className="close-modal-btn">✕</button>
            </div>
            <div className="bank-list">
              {ethiopianBanks.map(bank => (
                <button
                  key={bank.id}
                  className="bank-item"
                  onClick={() => handleBankSelect(bank)}
                >
                  <span className="bank-item-icon">{bank.icon}</span>
                  <div className="bank-item-info">
                    <strong>{bank.name}</strong>
                    <small>Code: {bank.code}</small>
                  </div>
                  <span className="bank-item-arrow">→</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transfer;