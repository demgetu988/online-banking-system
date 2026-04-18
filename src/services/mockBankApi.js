// Mock Banking Database
let accounts = [];
let transactions = [];
let nextAccountNumber = 1001;

// Initialize with some demo data
const initializeDemoData = () => {
  if (accounts.length === 0) {
    const demoUser = {
      id: 1,
      accountNumber: "1001",
      name: "John Doe",
      email: "john@example.com",
      phone: "1234567890",
      password: "password123",
      balance: 5000,
      createdAt: new Date()
    };
    accounts.push(demoUser);
    
    // Demo transactions
    transactions.push({
      id: 1,
      accountNumber: "1001",
      type: "deposit",
      amount: 5000,
      date: new Date(),
      description: "Initial deposit"
    });
  }
};

initializeDemoData();

export const mockRegister = async (userData) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Check if email already exists
      const existingUser = accounts.find(a => a.email === userData.email);
      
      if (existingUser) {
        reject({ 
          response: { 
            data: { message: 'Email already registered' } 
          } 
        });
      } else {
        const accountNumber = nextAccountNumber.toString();
        nextAccountNumber++;
        
        const newAccount = {
          id: accounts.length + 1,
          accountNumber: accountNumber,
          name: userData.name,
          email: userData.email,
          phone: userData.phone,
          password: userData.password,
          balance: userData.initialDeposit || 0,
          createdAt: new Date()
        };
        
        accounts.push(newAccount);
        
        // Add initial deposit transaction
        if (userData.initialDeposit > 0) {
          transactions.push({
            id: transactions.length + 1,
            accountNumber: accountNumber,
            type: "deposit",
            amount: userData.initialDeposit,
            date: new Date(),
            description: "Initial deposit"
          });
        }
        
        // FIXED: Returns account number correctly
        resolve({ 
          data: { 
            success: true, 
            accountNumber: accountNumber,
            message: 'Account created successfully' 
          } 
        });
      }
    }, 1000);
  });
};

export const mockLogin = async (credentials) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Changed: Now finds by EMAIL instead of account number
      const account = accounts.find(a => 
        a.email === credentials.email && 
        a.password === credentials.password
      );
      
      if (account) {
        resolve({ 
          data: { 
            token: 'mock-bank-token-' + Date.now(),
            user: {
              id: account.id,
              name: account.name,
              email: account.email,
              phone: account.phone
            },
            account: {
              accountNumber: account.accountNumber,
              balance: account.balance
            }
          } 
        });
      } else {
        reject({ 
          response: { 
            data: { message: 'Invalid email or password' } 
          } 
        });
      }
    }, 1000);
  });
};
export const getAccountDetails = async (accountNumber) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const account = accounts.find(a => a.accountNumber === accountNumber);
      if (account) {
        resolve({ data: account });
      } else {
        reject({ data: { message: 'Account not found' } });
      }
    }, 500);
  });
};

export const getTransactions = async (accountNumber) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const userTransactions = transactions
        .filter(t => t.accountNumber === accountNumber)
        .sort((a, b) => b.date - a.date);
      resolve({ data: userTransactions });
    }, 500);
  });
};

export const transferMoney = async (fromAccount, toAccountNumber, amount, description) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const fromAcc = accounts.find(a => a.accountNumber === fromAccount);
      const toAcc = accounts.find(a => a.accountNumber === toAccountNumber);
      
      if (!fromAcc) {
        reject({ response: { data: { message: 'Your account not found' } } });
        return;
      }
      
      if (!toAcc) {
        reject({ response: { data: { message: 'Recipient account not found' } } });
        return;
      }
      
      if (fromAcc.balance < amount) {
        reject({ response: { data: { message: 'Insufficient balance' } } });
        return;
      }
      
      if (amount <= 0) {
        reject({ response: { data: { message: 'Invalid amount' } } });
        return;
      }
      
      // Update balances
      fromAcc.balance -= amount;
      toAcc.balance += amount;
      
      // Add transactions
      const debitTransaction = {
        id: transactions.length + 1,
        accountNumber: fromAccount,
        type: "transfer_out",
        amount: amount,
        date: new Date(),
        description: description || `Transfer to ${toAccountNumber}`
      };
      
      const creditTransaction = {
        id: transactions.length + 2,
        accountNumber: toAccountNumber,
        type: "transfer_in",
        amount: amount,
        date: new Date(),
        description: description || `Transfer from ${fromAccount}`
      };
      
      transactions.push(debitTransaction, creditTransaction);
      
      resolve({ 
        data: { 
          success: true, 
          message: 'Transfer successful',
          newBalance: fromAcc.balance
        } 
      });
    }, 1000);
  });
};

export const depositMoney = async (accountNumber, amount) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const account = accounts.find(a => a.accountNumber === accountNumber);
      
      if (!account) {
        reject({ response: { data: { message: 'Account not found' } } });
        return;
      }
      
      if (amount <= 0) {
        reject({ response: { data: { message: 'Invalid amount' } } });
        return;
      }
      
      account.balance += amount;
      
      transactions.push({
        id: transactions.length + 1,
        accountNumber: accountNumber,
        type: "deposit",
        amount: amount,
        date: new Date(),
        description: "Cash deposit"
      });
      
      // FIXED: Returns deposit success with new balance
      resolve({ 
        data: { 
          success: true, 
          message: 'Deposit successful',
          newBalance: account.balance
        } 
      });
    }, 500);
  });
};
// Forgot Password
let resetOtps = {};

export const forgotPassword = async (email) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const account = accounts.find(a => a.email === email);
      if (account) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        resetOtps[email] = otp;
        console.log(`OTP for ${email}: ${otp}`); // In real app, send via email
        alert(`Your OTP is: ${otp}`); // Demo alert
        resolve({ data: { success: true } });
      } else {
        reject({ response: { data: { message: 'Email not found' } } });
      }
    }, 1000);
  });
};

export const resetPassword = async (email, otp, newPassword) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (resetOtps[email] === otp) {
        const account = accounts.find(a => a.email === email);
        if (account) {
          account.password = newPassword;
          delete resetOtps[email];
          resolve({ data: { success: true } });
        } else {
          reject({ response: { data: { message: 'Account not found' } } });
        }
      } else {
        reject({ response: { data: { message: 'Invalid OTP' } } });
      }
    }, 1000);
  });
};

// Bill Payments
let scheduledTransfers = [];

export const payBill = async (fromAccount, billType, amount, billAccount) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const account = accounts.find(a => a.accountNumber === fromAccount);
      if (!account) {
        reject({ response: { data: { message: 'Account not found' } } });
        return;
      }
      if (account.balance < amount) {
        reject({ response: { data: { message: 'Insufficient balance' } } });
        return;
      }
      
      account.balance -= amount;
      
      transactions.push({
        id: transactions.length + 1,
        accountNumber: fromAccount,
        type: "bill_payment",
        amount: amount,
        date: new Date(),
        description: `${billType} bill payment to ${billAccount}`
      });
      
      resolve({ data: { success: true, newBalance: account.balance } });
    }, 1000);
  });
};

export const getScheduledTransfers = async (accountNumber) => {
  return scheduledTransfers.filter(t => t.fromAccount === accountNumber);
};

export const createScheduledTransfer = async (transfer) => {
  return new Promise((resolve) => {
    const newTransfer = { ...transfer, id: Date.now(), status: 'pending' };
    scheduledTransfers.push(newTransfer);
    resolve({ data: newTransfer });
  });
};

export const cancelScheduledTransfer = async (id) => {
  scheduledTransfers = scheduledTransfers.filter(t => t.id !== id);
  return { data: { success: true } };
};