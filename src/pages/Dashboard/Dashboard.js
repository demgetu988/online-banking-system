import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { getTransactions } from '../../services/mockBankApi';
import { useTheme } from '../../contexts/ThemeContext';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const Dashboard = () => {
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [allTransactions, setAllTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showStatementModal, setShowStatementModal] = useState(false);
  const [statementMonth, setStatementMonth] = useState(new Date().getMonth());
  const [statementYear, setStatementYear] = useState(new Date().getFullYear());
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useTheme();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedAccount = localStorage.getItem('account');
    
    if (!token) {
      navigate('/login');
      return;
    }
    
    if (savedAccount) {
      const acc = JSON.parse(savedAccount);
      setAccount(acc);
      loadAllTransactions(acc.accountNumber);
    }
  }, [navigate]);

  // Typing animation effect
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user?.name) return;
    
    let index = 0;
    const text = `Welcome back, ${user?.name}! 👋`;
    
    const typingInterval = setInterval(() => {
      if (index <= text.length) {
        setDisplayText(text.substring(0, index));
        index++;
      } else {
        clearInterval(typingInterval);
        setIsTyping(false);
      }
    }, 100);
    
    return () => clearInterval(typingInterval);
  }, []);

  const loadAllTransactions = async (accountNumber) => {
    try {
      const response = await getTransactions(accountNumber);
      setAllTransactions(response.data);
      setTransactions(response.data.slice(0, 5));
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMonthlySpending = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = new Array(12).fill(0);
    
    allTransactions.forEach(transaction => {
      if (transaction.type === 'transfer_out') {
        const month = new Date(transaction.date).getMonth();
        monthlyData[month] += transaction.amount;
      }
    });
    
    return {
      labels: months,
      datasets: [{
        label: 'Monthly Spending',
        data: monthlyData,
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      }]
    };
  };

  const getCategorySpending = () => {
    const categories = {
      'Shopping': 0,
      'Bills': 0,
      'Entertainment': 0,
      'Food': 0,
      'Transport': 0,
      'Other': 0
    };
    
    allTransactions.forEach(transaction => {
      if (transaction.type === 'transfer_out') {
        const desc = transaction.description.toLowerCase();
        if (desc.includes('shopping') || desc.includes('amazon') || desc.includes('store')) {
          categories['Shopping'] += transaction.amount;
        } else if (desc.includes('bill') || desc.includes('electricity') || desc.includes('water')) {
          categories['Bills'] += transaction.amount;
        } else if (desc.includes('movie') || desc.includes('netflix') || desc.includes('game')) {
          categories['Entertainment'] += transaction.amount;
        } else if (desc.includes('food') || desc.includes('restaurant') || desc.includes('grocery')) {
          categories['Food'] += transaction.amount;
        } else if (desc.includes('taxi') || desc.includes('uber') || desc.includes('fuel')) {
          categories['Transport'] += transaction.amount;
        } else {
          categories['Other'] += transaction.amount;
        }
      }
    });
    
    return {
      labels: Object.keys(categories),
      datasets: [{
        data: Object.values(categories),
        backgroundColor: [
          'rgba(255, 99, 132, 0.5)',
          'rgba(54, 162, 235, 0.5)',
          'rgba(255, 206, 86, 0.5)',
          'rgba(75, 192, 192, 0.5)',
          'rgba(153, 102, 255, 0.5)',
          'rgba(255, 159, 64, 0.5)',
        ],
        borderWidth: 1,
      }]
    };
  };

  const getBalanceTrend = () => {
    const balances = [];
    let runningBalance = 0;
    
    [...allTransactions].reverse().forEach(transaction => {
      if (transaction.type === 'deposit' || transaction.type === 'transfer_in') {
        runningBalance += transaction.amount;
      } else if (transaction.type === 'transfer_out') {
        runningBalance -= transaction.amount;
      }
      balances.push(runningBalance);
    });
    
    return {
      labels: balances.map((_, i) => `Day ${i + 1}`),
      datasets: [{
        label: 'Balance Trend',
        data: balances.slice(-7),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.4,
        fill: true,
      }]
    };
  };

  const downloadStatement = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text('Bank Statement', 14, 22);
    doc.setFontSize(12);
    doc.text(`Account Holder: ${user.name}`, 14, 32);
    doc.text(`Account Number: ${account.accountNumber}`, 14, 38);
    doc.text(`Email: ${user.email}`, 14, 44);
    doc.text(`Statement Date: ${new Date().toLocaleDateString()}`, 14, 50);
    doc.text(`Current Balance: $${account.balance.toLocaleString()}`, 14, 56);
    
    const tableData = allTransactions.map(t => [
      new Date(t.date).toLocaleDateString(),
      t.type === 'deposit' ? 'Deposit' : t.type === 'transfer_out' ? 'Sent' : 'Received',
      t.description,
      `$${t.amount.toLocaleString()}`
    ]);
    
    doc.autoTable({
      startY: 65,
      head: [['Date', 'Type', 'Description', 'Amount']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [102, 126, 234] },
    });
    
    doc.save(`bank-statement-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const downloadMonthlyStatement = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const filteredTransactions = allTransactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === statementMonth && date.getFullYear() === statementYear;
    });
    
    const doc = new jsPDF();
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    doc.setFontSize(20);
    doc.text('Monthly Bank Statement', 14, 22);
    doc.setFontSize(12);
    doc.text(`Account Holder: ${user.name}`, 14, 32);
    doc.text(`Account Number: ${account.accountNumber}`, 14, 38);
    doc.text(`Month: ${months[statementMonth]} ${statementYear}`, 14, 44);
    
    const totalIncome = filteredTransactions
      .filter(t => t.type === 'deposit' || t.type === 'transfer_in')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = filteredTransactions
      .filter(t => t.type === 'transfer_out')
      .reduce((sum, t) => sum + t.amount, 0);
    
    doc.text(`Total Income: $${totalIncome.toLocaleString()}`, 14, 54);
    doc.text(`Total Expense: $${totalExpense.toLocaleString()}`, 14, 60);
    doc.text(`Net Balance: $${(totalIncome - totalExpense).toLocaleString()}`, 14, 66);
    
    const tableData = filteredTransactions.map(t => [
      new Date(t.date).toLocaleDateString(),
      t.type === 'deposit' ? 'Deposit' : t.type === 'transfer_out' ? 'Sent' : 'Received',
      t.description,
      `$${t.amount.toLocaleString()}`
    ]);
    
    doc.autoTable({
      startY: 75,
      head: [['Date', 'Type', 'Description', 'Amount']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [102, 126, 234] },
    });
    
    doc.save(`monthly-statement-${statementYear}-${statementMonth + 1}.pdf`);
    setShowStatementModal(false);
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: false,
      },
    },
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  const user = JSON.parse(localStorage.getItem('user'));
  const monthlySpendingData = getMonthlySpending();
  const categorySpendingData = getCategorySpending();
  const balanceTrendData = getBalanceTrend();

  return (
    <div className="dashboard-page">
      {/* Dashboard Header with Typing Animation */}
      <div className="dashboard-header">
        <div className="header-left">
          <div className="welcome-container">
            <h1 className="typing-text">
              {displayText}
              {isTyping && <span className="cursor">|</span>}
            </h1>
          </div>
          <p className="welcome-text sliding-light">✨ Here's your banking summary ✨</p>
        </div>
        <div className="header-right">
          <button onClick={toggleDarkMode} className="theme-btn-header">
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>
      </div>

      {/* Balance Card with Download Button */}
      <div className="balance-card">
        <h3>💰 Current Balance</h3>
        <div className="balance-amount">${account?.balance?.toLocaleString() || 0}</div>
        <p>Account Number: {account?.accountNumber}</p>
        <div className="balance-stats">
          <div className="stat">
            <span>Total Deposits:</span>
            <strong className="positive">
              +${allTransactions.filter(t => t.type === 'deposit').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
            </strong>
          </div>
          <div className="stat">
            <span>Total Sent:</span>
            <strong className="negative">
              -${allTransactions.filter(t => t.type === 'transfer_out').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
            </strong>
          </div>
        </div>
        <button onClick={downloadStatement} className="balance-download-btn">
          📄 Download Full Statement
        </button>
      </div>

      {/* Charts Grid */}
      <div className="dashboard-grid">
        <div className="chart-card">
          <h3>📊 Monthly Spending</h3>
          <Bar data={monthlySpendingData} options={chartOptions} />
        </div>

        <div className="chart-card">
          <h3>🥧 Spending Categories</h3>
          <Pie data={categorySpendingData} />
        </div>

        <div className="chart-card full-width">
          <h3>📈 Balance Trend (Last 7 Days)</h3>
          <Line data={balanceTrendData} options={chartOptions} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>⚡ Quick Actions</h3>
        <div className="action-buttons">
          <button onClick={() => navigate('/transfer')} className="action-btn">
            💸 Send Money
          </button>
          <button onClick={() => navigate('/deposit')} className="action-btn">
            💰 Deposit
          </button>
          <button onClick={() => navigate('/bill-payment')} className="action-btn">
            🧾 Pay Bills
          </button>
          <button onClick={() => navigate('/transactions')} className="action-btn">
            📜 View All Transactions
          </button>
          <button onClick={() => setShowStatementModal(true)} className="action-btn">
            📅 Monthly Statement
          </button>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="recent-transactions">
        <h3>🕒 Recent Transactions</h3>
        <div className="transactions-list">
          {transactions.length === 0 ? (
            <p>No transactions yet</p>
          ) : (
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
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
                    <td>{transaction.description}</td>
                    <td className={transaction.type === 'deposit' || transaction.type === 'transfer_in' ? 'positive' : 'negative'}>
                      {transaction.type === 'deposit' || transaction.type === 'transfer_in' ? '+' : '-'}${transaction.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Monthly Statement Modal */}
      {showStatementModal && (
        <div className="modal-overlay" onClick={() => setShowStatementModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Generate Monthly Statement</h3>
            <div className="form-group">
              <label>Month:</label>
              <select value={statementMonth} onChange={(e) => setStatementMonth(parseInt(e.target.value))}>
                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((month, idx) => (
                  <option key={idx} value={idx}>{month}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Year:</label>
              <select value={statementYear} onChange={(e) => setStatementYear(parseInt(e.target.value))}>
                <option value={2023}>2023</option>
                <option value={2024}>2024</option>
                <option value={2025}>2025</option>
              </select>
            </div>
            <div className="modal-buttons">
              <button onClick={downloadMonthlyStatement} className="pdf-btn">
                Download PDF
              </button>
              <button onClick={() => setShowStatementModal(false)} className="cancel-btn">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;