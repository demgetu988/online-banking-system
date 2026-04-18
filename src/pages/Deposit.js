import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { depositMoney } from '../../services/mockBankApi';

const Deposit = () => {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const account = JSON.parse(localStorage.getItem('account'));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const depositAmount = parseFloat(amount);

    if (depositAmount <= 0) {
      setError('Please enter a valid amount');
      setLoading(false);
      return;
    }

    try {
      const response = await depositMoney(account.accountNumber, depositAmount);
      
      if (response.data.success) {
        // Update local account balance
        const updatedAccount = { ...account, balance: response.data.newBalance };
        localStorage.setItem('account', JSON.stringify(updatedAccount));
        
        setSuccess(`Successfully deposited $${depositAmount}`);
        setAmount('');
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Deposit failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const quickAmounts = [100, 500, 1000, 5000];

  return (
    <div className="deposit-container">
      <div className="deposit-card">
        <h2>💰 Deposit Money</h2>
        
        <div className="balance-info">
          <p>Current Balance: <strong>${account?.balance?.toLocaleString()}</strong></p>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Deposit Amount ($):</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              min="0.01"
              step="0.01"
              placeholder="Enter amount to deposit"
            />
          </div>

          <div className="quick-amounts">
            <p>Quick amounts:</p>
            {quickAmounts.map((quickAmount) => (
              <button
                key={quickAmount}
                type="button"
                className="quick-amount-btn"
                onClick={() => setAmount(quickAmount.toString())}
              >
                ${quickAmount}
              </button>
            ))}
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Processing...' : 'Deposit Money'}
          </button>
        </form>

        <div className="deposit-info">
          <h4>Deposit Methods:</h4>
          <ul>
            <li>Bank Transfer</li>
            <li>Credit/Debit Card</li>
            <li>Cash Deposit at Branch</li>
          </ul>
          <p className="note">Note: This is a simulation. No real money is transferred.</p>
        </div>
      </div>
    </div>
  );
};

export default Deposit;