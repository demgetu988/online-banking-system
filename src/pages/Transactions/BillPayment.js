import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { payBill } from '../../services/mockBankApi';

const BillPayment = () => {
  const [billType, setBillType] = useState('');
  const [amount, setAmount] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [mobileProvider, setMobileProvider] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const billTypes = [
    { id: 'electricity', name: '⚡ Electricity Bill', icon: '⚡', fields: ['accountNumber'] },
    { id: 'water', name: '💧 Water Bill', icon: '💧', fields: ['accountNumber'] },
    { id: 'internet', name: '🌐 Internet Bill', icon: '🌐', fields: ['accountNumber'] },
    { id: 'creditcard', name: '💳 Credit Card Bill', icon: '💳', fields: ['accountNumber'] },
    { id: 'mobile', name: '📱 Mobile Recharge', icon: '📱', fields: ['mobileProvider', 'mobileNumber'] },
    { id: 'gas', name: '🔥 Gas Bill', icon: '🔥', fields: ['accountNumber'] },
    { id: 'tv', name: '📺 TV Subscription', icon: '📺', fields: ['accountNumber'] },
    { id: 'education', name: '📚 Education Fee', icon: '📚', fields: ['accountNumber'] }
  ];

  // Mobile providers for Ethiopia
  const mobileProviders = [
    { id: 'ethiotelecom', name: '📱 Ethio Telecom', prefix: '09', networks: ['09', '07'], minLength: 10 },
    { id: 'safaricom', name: '📱 Safaricom Ethiopia', prefix: '09', networks: ['09'], minLength: 10 }
  ];

  const handleBillTypeChange = (type) => {
    setBillType(type);
    setAccountNumber('');
    setMobileProvider('');
    setMobileNumber('');
    setAmount('');
    setError('');
  };

  const validateMobileNumber = (number, provider) => {
    const cleanNumber = number.replace(/\D/g, '');
    
    if (provider === 'ethiotelecom') {
      // Ethio Telecom: 09xxxxxxxx or 07xxxxxxxx
      if (!cleanNumber.match(/^(09|07)[0-9]{8}$/)) {
        return 'Invalid Ethio Telecom number. Must be 09xxxxxxxx or 07xxxxxxxx';
      }
    } else if (provider === 'safaricom') {
      // Safaricom: 09xxxxxxxx
      if (!cleanNumber.match(/^09[0-9]{8}$/)) {
        return 'Invalid Safaricom number. Must be 09xxxxxxxx';
      }
    }
    return null;
  };

  const getRechargeOptions = () => {
    return [
      { value: 10, label: '10 ETB', bonus: '0 MB' },
      { value: 20, label: '20 ETB', bonus: '10 MB' },
      { value: 50, label: '50 ETB', bonus: '50 MB' },
      { value: 100, label: '100 ETB', bonus: '150 MB' },
      { value: 200, label: '200 ETB', bonus: '500 MB + 30 mins' },
      { value: 500, label: '500 ETB', bonus: '2 GB + 100 mins' },
      { value: 1000, label: '1000 ETB', bonus: '5 GB + 300 mins' }
    ];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const userAccount = JSON.parse(localStorage.getItem('account'));
    const billAmount = parseFloat(amount);

    if (billAmount <= 0) {
      setError('Please enter a valid amount');
      setLoading(false);
      return;
    }

    if (billAmount > userAccount.balance) {
      setError('Insufficient balance');
      setLoading(false);
      return;
    }

    // Validate based on bill type
    if (billType === 'mobile') {
      const validationError = validateMobileNumber(mobileNumber, mobileProvider);
      if (validationError) {
        setError(validationError);
        setLoading(false);
        return;
      }
    }

    let paymentDescription = '';
    let recipientInfo = '';

    if (billType === 'mobile') {
      const providerName = mobileProvider === 'ethiotelecom' ? 'Ethio Telecom' : 'Safaricom Ethiopia';
      paymentDescription = `${providerName} mobile recharge for ${mobileNumber}`;
      recipientInfo = mobileNumber;
      
      // Add bonus info
      const rechargeOption = getRechargeOptions().find(opt => opt.value === billAmount);
      if (rechargeOption && rechargeOption.bonus !== '0 MB') {
        paymentDescription += ` (Bonus: ${rechargeOption.bonus})`;
      }
    } else {
      const selectedBill = billTypes.find(b => b.id === billType);
      paymentDescription = `${selectedBill?.name} payment for account ${accountNumber}`;
      recipientInfo = accountNumber;
    }

    try {
      const response = await payBill(
        userAccount.accountNumber,
        billType,
        billAmount,
        recipientInfo
      );
      
      if (response.data.success) {
        const updatedAccount = { ...userAccount, balance: response.data.newBalance };
        localStorage.setItem('account', JSON.stringify(updatedAccount));
        
        let successMessage = '';
        if (billType === 'mobile') {
          const providerName = mobileProvider === 'ethiotelecom' ? 'Ethio Telecom' : 'Safaricom Ethiopia';
          const rechargeOption = getRechargeOptions().find(opt => opt.value === billAmount);
          successMessage = `✅ Successfully recharged ${mobileNumber} with ${billAmount} ETB via ${providerName}!`;
          if (rechargeOption && rechargeOption.bonus !== '0 MB') {
            successMessage += ` You received ${rechargeOption.bonus} bonus!`;
          }
        } else {
          const selectedBill = billTypes.find(b => b.id === billType);
          successMessage = `✅ Successfully paid ${selectedBill?.name} of $${billAmount}`;
        }
        
        setSuccess(successMessage);
        setTimeout(() => navigate('/dashboard'), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const currentBill = billTypes.find(b => b.id === billType);
  const isMobileRecharge = billType === 'mobile';
  const rechargeOptions = getRechargeOptions();

  return (
    <div className="transfer-container">
      <div className="transfer-card">
        <h2>🧾 Pay Bills & Recharge</h2>
        
        <div className="balance-info">
          <p>Your Balance: <strong>${JSON.parse(localStorage.getItem('account'))?.balance?.toLocaleString()}</strong></p>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Bill Type:</label>
            <div className="bill-type-buttons">
              {billTypes.map(bill => (
                <button
                  key={bill.id}
                  type="button"
                  className={`bill-type-btn ${billType === bill.id ? 'active' : ''}`}
                  onClick={() => handleBillTypeChange(bill.id)}
                >
                  <span className="bill-icon">{bill.icon}</span>
                  <span className="bill-name">{bill.name}</span>
                </button>
              ))}
            </div>
          </div>

          {billType && (
            <>
              {isMobileRecharge ? (
                <>
                  {/* Mobile Provider Selection */}
                  <div className="form-group">
                    <label>Select Mobile Provider:</label>
                    <div className="provider-buttons">
                      {mobileProviders.map(provider => (
                        <button
                          key={provider.id}
                          type="button"
                          className={`provider-btn ${mobileProvider === provider.id ? 'active' : ''}`}
                          onClick={() => {
                            setMobileProvider(provider.id);
                            setMobileNumber('');
                          }}
                        >
                          <span className="provider-icon">{provider.name.split(' ')[0]}</span>
                          <span className="provider-name">{provider.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mobile Number Input */}
                  {mobileProvider && (
                    <>
                      <div className="form-group">
                        <label>Mobile Number:</label>
                        <input
                          type="tel"
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value)}
                          required
                          placeholder={mobileProvider === 'ethiotelecom' ? 'Enter 10-digit number (09XXXXXXXX or 07XXXXXXXX)' : 'Enter 10-digit number (09XXXXXXXX)'}
                        />
                        <small className="helper-text">
                          {mobileProvider === 'ethiotelecom' 
                            ? 'Ethio Telecom: Starts with 09 or 07 (10 digits)' 
                            : 'Safaricom: Starts with 09 (10 digits)'}
                        </small>
                      </div>

                      {/* Recharge Amount Options */}
                      <div className="form-group">
                        <label>Select Recharge Amount:</label>
                        <div className="recharge-options">
                          {rechargeOptions.map(option => (
                            <button
                              key={option.value}
                              type="button"
                              className={`recharge-option ${amount === option.value.toString() ? 'active' : ''}`}
                              onClick={() => setAmount(option.value.toString())}
                            >
                              <span className="amount">{option.label}</span>
                              {option.bonus !== '0 MB' && (
                                <span className="bonus">+{option.bonus}</span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Custom Amount Input */}
                      <div className="form-group">
                        <label>Or Custom Amount (ETB):</label>
                        <input
                          type="number"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="Enter custom amount"
                          min="1"
                          step="1"
                        />
                      </div>
                    </>
                  )}
                </>
              ) : (
                <>
                  <div className="form-group">
                    <label>Account/Bill Number:</label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      required
                      placeholder={`Enter ${currentBill?.name} account number`}
                    />
                  </div>

                  <div className="form-group">
                    <label>Amount ($):</label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      min="1"
                      step="1"
                      placeholder="Enter amount to pay"
                    />
                  </div>
                </>
              )}

              <button type="submit" disabled={loading}>
                {loading ? 'Processing...' : isMobileRecharge ? 'Recharge Now' : 'Pay Bill'}
              </button>
            </>
          )}
        </form>

        {/* Mobile Recharge Info */}
        {isMobileRecharge && mobileProvider && (
          <div className="recharge-info">
            <h4>📱 Mobile Recharge Benefits:</h4>
            <ul>
              {mobileProvider === 'ethiotelecom' ? (
                <>
                  <li>✅ Instant recharge for Ethio Telecom numbers</li>
                  <li>✅ Bonus data and call minutes on select amounts</li>
                  <li>✅ Valid for prepaid and postpaid plans</li>
                  <li>✅ 24/7 customer support</li>
                </>
              ) : (
                <>
                  <li>✅ Instant recharge for Safaricom Ethiopia numbers</li>
                  <li>✅ Competitive bonus packages</li>
                  <li>✅ Seamless integration with Safaricom network</li>
                  <li>✅ Reliable and fast service</li>
                </>
              )}
            </ul>
          </div>
        )}

        <div className="transfer-info">
          <h4>📌 Available Bill Payments:</h4>
          <ul>
            <li><strong>⚡ Electricity</strong> - EEU bills</li>
            <li><strong>💧 Water</strong> - Water bills</li>
            <li><strong>🌐 Internet</strong> - ISP subscriptions</li>
            <li><strong>💳 Credit Card</strong> - Credit card payments</li>
            <li><strong>📱 Mobile Recharge</strong> - Ethio Telecom & Safaricom</li>
            <li><strong>🔥 Gas</strong> - Gas bill payments</li>
            <li><strong>📺 TV</strong> - TV subscriptions</li>
            <li><strong>📚 Education</strong> - School fees</li>
          </ul>
          <p className="note">💡 Note: All payments are processed instantly. Minimum payment: $1</p>
        </div>
      </div>
    </div>
  );
};

export default BillPayment;