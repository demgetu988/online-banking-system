import React, { useState, useEffect } from 'react';
import { getTransactions } from '../../services/mockBankApi';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    // Apply both filter and search whenever either changes
    let result = transactions;
    
    // Apply type filter
    if (filter !== 'all') {
      result = result.filter(t => t.type === filter);
    }
    
    // Apply search filter
    if (searchTerm.trim() !== '') {
      result = result.filter(t => 
        t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.amount.toString().includes(searchTerm) ||
        (t.type === 'deposit' && 'deposit'.includes(searchTerm.toLowerCase())) ||
        (t.type === 'transfer_out' && 'sent'.includes(searchTerm.toLowerCase())) ||
        (t.type === 'transfer_in' && 'received'.includes(searchTerm.toLowerCase()))
      );
    }
    
    setFilteredTransactions(result);
  }, [transactions, filter, searchTerm]);

  const loadTransactions = async () => {
    const account = JSON.parse(localStorage.getItem('account'));
    try {
      const response = await getTransactions(account.accountNumber);
      setTransactions(response.data);
      setFilteredTransactions(response.data);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (type) => {
    setFilter(type);
  };

  const getTotalByType = (type) => {
    return filteredTransactions
      .filter(t => t.type === type)
      .reduce((sum, t) => sum + t.amount, 0)
      .toFixed(2);
  };

  const getTotalBalance = () => {
    const totalDeposits = filteredTransactions
      .filter(t => t.type === 'deposit' || t.type === 'transfer_in')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalWithdrawals = filteredTransactions
      .filter(t => t.type === 'transfer_out')
      .reduce((sum, t) => sum + t.amount, 0);
    return (totalDeposits - totalWithdrawals).toFixed(2);
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  if (loading) {
    return <div className="loading">Loading transactions...</div>;
  }

  return (
    <div className="transactions-container">
      <div className="transactions-header">
        <h2>📊 Transaction History</h2>
        <p className="transaction-count">{filteredTransactions.length} transactions found</p>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder="🔍 Search by description, amount, or type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button onClick={clearSearch} className="clear-search-btn">
              ✕ Clear
            </button>
          )}
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="filter-buttons">
        <button 
          className={filter === 'all' ? 'active' : ''} 
          onClick={() => handleFilter('all')}
        >
          All ({transactions.length})
        </button>
        <button 
          className={filter === 'deposit' ? 'active' : ''} 
          onClick={() => handleFilter('deposit')}
        >
          Deposits ({transactions.filter(t => t.type === 'deposit').length})
        </button>
        <button 
          className={filter === 'transfer_out' ? 'active' : ''} 
          onClick={() => handleFilter('transfer_out')}
        >
          Sent ({transactions.filter(t => t.type === 'transfer_out').length})
        </button>
        <button 
          className={filter === 'transfer_in' ? 'active' : ''} 
          onClick={() => handleFilter('transfer_in')}
        >
          Received ({transactions.filter(t => t.type === 'transfer_in').length})
        </button>
      </div>

      {/* Summary Statistics */}
      <div className="summary-stats">
        <div className="stat-card">
          <h4>Total Deposits</h4>
          <p className="positive">+${getTotalByType('deposit')}</p>
        </div>
        <div className="stat-card">
          <h4>Total Received</h4>
          <p className="positive">+${getTotalByType('transfer_in')}</p>
        </div>
        <div className="stat-card">
          <h4>Total Sent</h4>
          <p className="negative">-${getTotalByType('transfer_out')}</p>
        </div>
        <div className="stat-card">
          <h4>Net Balance</h4>
          <p className={getTotalBalance() >= 0 ? 'positive' : 'negative'}>
            ${Math.abs(getTotalBalance())}
          </p>
        </div>
      </div>

      {/* Search Result Info */}
      {searchTerm && (
        <div className="search-info">
          🔍 Showing results for: <strong>"{searchTerm}"</strong>
        </div>
      )}

      {/* Transactions Table */}
      <div className="transactions-list-full">
        {filteredTransactions.length === 0 ? (
          <div className="no-transactions">
            <p>😕 No transactions found</p>
            {searchTerm && (
              <button onClick={clearSearch} className="clear-filter-btn">
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <table className="transactions-table-full">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Type</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="date-cell">
                    {new Date(transaction.date).toLocaleDateString()}
                    <br />
                    <small>{new Date(transaction.date).toLocaleTimeString()}</small>
                  </td>
                  <td>
                    <span className={`transaction-type ${transaction.type}`}>
                      {transaction.type === 'deposit' ? '💰 Deposit' : 
                       transaction.type === 'transfer_out' ? '📤 Sent' : '📥 Received'}
                    </span>
                  </td>
                  <td className="description-cell">{transaction.description}</td>
                  <td className={transaction.type === 'deposit' || transaction.type === 'transfer_in' ? 'positive' : 'negative'}>
                    {transaction.type === 'deposit' || transaction.type === 'transfer_in' ? '+' : '-'}${transaction.amount.toLocaleString()}
                  </td>
                  <td><span className="status-completed">✓ Completed</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Export Options */}
      {filteredTransactions.length > 0 && (
        <div className="export-options">
          <button className="export-btn" onClick={() => window.print()}>
            🖨️ Print Statement
          </button>
        </div>
      )}
    </div>
  );
};

export default Transactions;