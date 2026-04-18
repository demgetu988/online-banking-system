import React, { useState, useEffect } from 'react';
import { getScheduledTransfers, createScheduledTransfer, cancelScheduledTransfer } from '../../services/mockBankApi';

const ScheduledTransfer = () => {
  const [scheduledTransfers, setScheduledTransfers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    toAccount: '',
    amount: '',
    date: '',
    frequency: 'one-time',
    description: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadScheduledTransfers();
  }, []);

  const loadScheduledTransfers = async () => {
    const account = JSON.parse(localStorage.getItem('account'));
    const transfers = await getScheduledTransfers(account.accountNumber);
    setScheduledTransfers(transfers);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const account = JSON.parse(localStorage.getItem('account'));
    
    try {
      await createScheduledTransfer({
        fromAccount: account.accountNumber,
        ...formData,
        amount: parseFloat(formData.amount)
      });
      setSuccess('Scheduled transfer created successfully');
      setShowForm(false);
      loadScheduledTransfers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = async (id) => {
    await cancelScheduledTransfer(id);
    loadScheduledTransfers();
  };

  return (
    <div className="transactions-container">
      <div className="transactions-header">
        <h2>⏰ Scheduled Transfers</h2>
        <button className="create-btn" onClick={() => setShowForm(!showForm)}>
          + New Scheduled Transfer
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {showForm && (
        <div className="transfer-card">
          <h3>Schedule New Transfer</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Recipient Account:</label>
              <input type="text" required onChange={e => setFormData({...formData, toAccount: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Amount:</label>
              <input type="number" required onChange={e => setFormData({...formData, amount: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Schedule Date:</label>
              <input type="datetime-local" required onChange={e => setFormData({...formData, date: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Frequency:</label>
              <select onChange={e => setFormData({...formData, frequency: e.target.value})}>
                <option value="one-time">One Time</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <button type="submit">Schedule Transfer</button>
          </form>
        </div>
      )}

      <div className="transactions-list-full">
        {scheduledTransfers.length === 0 ? (
          <p>No scheduled transfers</p>
        ) : (
          <table className="transactions-table-full">
            <thead>
              <tr><th>Date</th><th>To Account</th><th>Amount</th><th>Frequency</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {scheduledTransfers.map(transfer => (
                <tr key={transfer.id}>
                  <td>{new Date(transfer.date).toLocaleString()}</td>
                  <td>{transfer.toAccount}</td>
                  <td>${transfer.amount}</td>
                  <td>{transfer.frequency}</td>
                  <td><span className="status-pending">Pending</span></td>
                  <td><button onClick={() => handleCancel(transfer.id)} className="cancel-btn">Cancel</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ScheduledTransfer;