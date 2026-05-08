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
            fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: parsedUser }) });
          }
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

    const newUser = { id: Date.now().toString(), name, email, password, walletBalance: 1000 };
    accounts.push(newUser);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: accounts }) });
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
    if (!user) return false;
    const updatedUser = { ...user, walletBalance: user.walletBalance + amount };
    setUser(updatedUser);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: updatedUser }) });

    // Update the master accounts array to persist changes across logins
    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    const updatedAccounts = accounts.map(a => a.id === user.id ? { ...a, walletBalance: updatedUser.walletBalance } : a);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: updatedAccounts }) });
    return true;
  };

  const deductFunds = async (amount) => {
    if (!user || user.walletBalance < amount) return false;
    const updatedUser = { ...user, walletBalance: user.walletBalance - amount };
    setUser(updatedUser);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user', value: updatedUser }) });

    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    const updatedAccounts = accounts.map(a => a.id === user.id ? { ...a, walletBalance: updatedUser.walletBalance } : a);
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: updatedAccounts }) });
    return true;
  };

  const processSystemPayment = async (targetUserName, amount) => {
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
        return { ...a, walletBalance: (a.walletBalance || 0) + amount };
      }
      return a;
    });
    await fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'accounts', value: updatedAccounts }) });
    return true;
  };

  return (
    <AuthContext.Provider value={{
      user,
      userAvatar,
      updateUserAvatar,
      login,
      signup,
      logout,
      loading,
      addFunds,
      deductFunds,
      processSystemPayment
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);



