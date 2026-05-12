"use client";
import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userAvatar, setUserAvatar] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Load User
    fetch('/api/db?key=user')
      .then(res => res.json())
      .then(data => {
        if (data.value) {
          const parsedUser = data.value;
          if (parsedUser.walletBalance === undefined) {
            parsedUser.walletBalance = 1000;
          }
          if (!parsedUser.transactions) {
            parsedUser.transactions = [];
          }
          fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: parsedUser }) });
          setUser(parsedUser);

          // Load specific user's avatar
          if (parsedUser.id) {
            fetch(`/api/db?key=user_avatar_${parsedUser.id}`)
              .then(r => r.json())
              .then(d => {
                if (d.value) setUserAvatar(d.value);
              })
              .catch(err => console.error("Failed to load user avatar:", err));
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load user:", err);
        setLoading(false);
      });
  }, []);

  const login = async (email, password) => {
    if (email === "demo@altar.com" && password === "demo123") {
      const u = { id: "1", name: "Demo User", email, walletBalance: 1000 };
      setUser(u);

      const avatarData = await fetch(`/api/db?key=user_avatar_${u.id}`).then(r => r.json());
      if (avatarData.value) setUserAvatar(avatarData.value);
      else setUserAvatar(null);

      await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: u }) });
      return true;
    }

    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    const found = accounts.find(a => a.email === email && a.password === password);

    if (found) {
      const u = {
        id: found.id,
        name: found.name,
        email: found.email,
        walletBalance: found.walletBalance !== undefined ? found.walletBalance : 1000
      };
      setUser(u);

      const avatarData = await fetch(`/api/db?key=user_avatar_${u.id}`).then(r => r.json());
      if (avatarData.value) setUserAvatar(avatarData.value);
      else setUserAvatar(null);

      await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: u }) });
      return true;
    }
    return false;
  };

  const signup = async (name, email, password) => {
    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    if (accounts.find(a => a.email === email)) return false;

    const newUser = { id: Date.now().toString(), name, email, password, walletBalance: 1000, transactions: [] };
    accounts.push(newUser);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: accounts }) });
    return true;
  };

  const googleLogin = async (name, email, sub) => {
    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    let found = accounts.find(a => a.email === email);

    if (!found) {
      // Auto-signup if not found
      found = { id: Date.now().toString(), name, email, password: sub, walletBalance: 1000, transactions: [] };
      accounts.push(found);
      await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: accounts }) });
    }

    // Set user session
    const u = {
      id: found.id,
      name: found.name,
      email: found.email,
      walletBalance: found.walletBalance !== undefined ? found.walletBalance : 1000,
      transactions: found.transactions || []
    };
    setUser(u);

    const avatarData = await fetch(`/api/db?key=user_avatar_${u.id}`).then(r => r.json());
    if (avatarData.value) setUserAvatar(avatarData.value);
    else setUserAvatar(null);

    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: u }) });
    return true;
  };

  const logout = async () => {
    setUser(null);
    setUserAvatar(null);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'remove', key: 'user' }) });
    window.location.href = "/signin"; // Redirect to signin after logout
  };

  const updateUserAvatar = (base64String) => {
    setUserAvatar(base64String);
    if (user?.id) {
      if (base64String) {
        fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: `user_avatar_${user.id}`, value: base64String }) });
      } else {
        fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'remove', key: `user_avatar_${user.id}` }) });
      }
    }
  };

  const addFunds = async (amount) => {
    const newTransaction = {
      id: `TX-${Date.now()}`,
      type: 'Deposit',
      amount,
      date: new Date().toISOString(),
      description: 'Funds added to wallet'
    };
    const updatedUser = { 
      ...user, 
      walletBalance: user.walletBalance + amount,
      transactions: [newTransaction, ...(user.transactions || [])]
    };
    setUser(updatedUser);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: updatedUser }) });

    // Update the master accounts array to persist changes across logins
    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    const updatedAccounts = accounts.map(a => a.id === user.id ? { ...a, ...updatedUser } : a);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: updatedAccounts }) });
    return true;
  };

  const deductFunds = async (amount) => {
    const newTransaction = {
      id: `TX-${Date.now()}`,
      type: 'Payment',
      amount: -amount,
      date: new Date().toISOString(),
      description: 'Marketplace Purchase'
    };
    const updatedUser = { 
      ...user, 
      walletBalance: user.walletBalance - amount,
      transactions: [newTransaction, ...(user.transactions || [])]
    };
    setUser(updatedUser);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: updatedUser }) });

    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    const updatedAccounts = accounts.map(a => a.id === user.id ? { ...a, ...updatedUser } : a);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: updatedAccounts }) });
    return true;
  };

  const processSystemPayment = async (targetUserName, amount, description = 'Marketplace Payment') => {
    if (amount <= 0) return false;

    // If the target user is the currently logged in user
    if (user && user.name === targetUserName) {
      await addFunds(amount);
      return true;
    }

    // Otherwise, find the user in accounts array and update their balance
    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    const updatedAccounts = accounts.map(a => {
      if (a.name === targetUserName) {
        const newTx = {
          id: `TX-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          type: 'Income',
          amount: amount,
          date: new Date().toISOString(),
          description: description
        };
        return { 
          ...a, 
          walletBalance: (a.walletBalance || 0) + amount,
          transactions: [newTx, ...(a.transactions || [])]
        };
      }
      return a;
    });
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: updatedAccounts }) });
    return true;
  };

  const blockUser = async (targetName) => {
    if (!user) return;
    const blockedList = user.blockedUsers || [];
    if (blockedList.includes(targetName)) return;

    const updatedUser = { ...user, blockedUsers: [...blockedList, targetName] };
    setUser(updatedUser);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: updatedUser }) });

    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    const updatedAccounts = accounts.map(a => a.id === user.id ? { ...a, ...updatedUser } : a);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: updatedAccounts }) });
  };

  const unblockUser = async (targetName) => {
    if (!user) return;
    const blockedList = user.blockedUsers || [];
    const updatedUser = { ...user, blockedUsers: blockedList.filter(name => name !== targetName) };
    setUser(updatedUser);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: updatedUser }) });

    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    const updatedAccounts = accounts.map(a => a.id === user.id ? { ...a, ...updatedUser } : a);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: updatedAccounts }) });
  };

  return (
    <AuthContext.Provider value={{
      user,
      userAvatar,
      updateUserAvatar,
      login,
      signup,
      googleLogin,
      logout,
      loading,
      addFunds,
      deductFunds,
      processSystemPayment,
      blockUser,
      unblockUser
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);



