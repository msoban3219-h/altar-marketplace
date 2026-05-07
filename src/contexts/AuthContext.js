"use client";
import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [marketplace, setMarketplace] = useState([]);

  useEffect(() => {
    // 1. Load User - This ensures the name (Wamiq, Soban, etc.) is dynamic
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsedUser = JSON.parse(stored);
      // Initialize wallet balance if not present
      if (parsedUser.walletBalance === undefined) {
        parsedUser.walletBalance = 1000;
        localStorage.setItem("user", JSON.stringify(parsedUser));
      }
      setUser(parsedUser);
    }

    // 2. Load Global Marketplace Listings
    const storedMarketplace = localStorage.getItem("marketplace");
    if (storedMarketplace) {
      setMarketplace(JSON.parse(storedMarketplace));
    } else {
      const initialData = [];
      setMarketplace(initialData);
      localStorage.setItem("marketplace", JSON.stringify(initialData));
    }

    setLoading(false);
  }, []);

  const login = (email, password) => {
    if (email === "demo@altar.com" && password === "demo123") {
      const u = { id: "1", name: "Demo User", email, walletBalance: 1000 };
      setUser(u);
      localStorage.setItem("user", JSON.stringify(u));
      return true;
    }

    const accounts = JSON.parse(localStorage.getItem("accounts") || "[]");
    const found = accounts.find(a => a.email === email && a.password === password);

    if (found) {
      const u = {
        id: found.id,
        name: found.name,
        email: found.email,
        walletBalance: found.walletBalance !== undefined ? found.walletBalance : 1000
      };
      setUser(u);
      localStorage.setItem("user", JSON.stringify(u));
      return true;
    }
    return false;
  };

  const signup = (name, email, password) => {
    const accounts = JSON.parse(localStorage.getItem("accounts") || "[]");
    if (accounts.find(a => a.email === email)) return false;

    const newUser = { id: Date.now().toString(), name, email, password, walletBalance: 1000 };
    accounts.push(newUser);
    localStorage.setItem("accounts", JSON.stringify(accounts));
    return true;
  };

  const listAiAgent = (agentName, price, type) => {
    if (!user) return false;

    const newAgent = {
      id: Date.now().toString(),
      name: agentName,
      buyPrice: price, // Matching the naming convention used in AICard
      category: "Productivity", // Default category
      creator: user.name, // This links the agent to Wamiq/Soban dynamically
      status: "listed",
      ownerId: user.id
    };

    const updatedMarketplace = [...marketplace, newAgent];
    setMarketplace(updatedMarketplace);
    localStorage.setItem("marketplace", JSON.stringify(updatedMarketplace));
    return true;
  };

  // ADDED: Logical function to unlist an agent
  const unlistAiAgent = (agentId) => {
    const updatedMarketplace = marketplace.filter(agent => agent.id !== agentId);
    setMarketplace(updatedMarketplace);
    localStorage.setItem("marketplace", JSON.stringify(updatedMarketplace));
  };

  const updateAgentStatus = (agentId, newStatus) => {
    const updatedMarketplace = marketplace.map(agent =>
      agent.id === agentId ? { ...agent, status: newStatus } : agent
    );
    setMarketplace(updatedMarketplace);
    localStorage.setItem("marketplace", JSON.stringify(updatedMarketplace));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  const addFunds = (amount) => {
    if (!user) return false;
    const updatedUser = { ...user, walletBalance: user.walletBalance + amount };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));

    // Also update accounts array if needed, but for this demo updating 'user' is enough
    const accounts = JSON.parse(localStorage.getItem("accounts") || "[]");
    const updatedAccounts = accounts.map(a => a.id === user.id ? { ...a, walletBalance: updatedUser.walletBalance } : a);
    localStorage.setItem("accounts", JSON.stringify(updatedAccounts));
    return true;
  };

  const deductFunds = (amount) => {
    if (!user || user.walletBalance < amount) return false;
    const updatedUser = { ...user, walletBalance: user.walletBalance - amount };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));

    const accounts = JSON.parse(localStorage.getItem("accounts") || "[]");
    const updatedAccounts = accounts.map(a => a.id === user.id ? { ...a, walletBalance: updatedUser.walletBalance } : a);
    localStorage.setItem("accounts", JSON.stringify(updatedAccounts));
    return true;
  };

  // ADDED: Process system payments (royalties, secondary sales) to other users
  const processSystemPayment = (targetUserName, amount) => {
    if (amount <= 0) return false;

    // If the target user is the currently logged in user
    if (user && user.name === targetUserName) {
      addFunds(amount);
      return true;
    }

    // Otherwise, find the user in accounts array and update their balance
    const accounts = JSON.parse(localStorage.getItem("accounts") || "[]");
    const updatedAccounts = accounts.map(a => {
      if (a.name === targetUserName) {
        return { ...a, walletBalance: (a.walletBalance || 0) + amount };
      }
      return a;
    });
    localStorage.setItem("accounts", JSON.stringify(updatedAccounts));
    return true;
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      signup,
      logout,
      loading,
      marketplace,
      listAiAgent,
      unlistAiAgent, // Exposed for use in AICard
      updateAgentStatus,
      addFunds,
      deductFunds,
      processSystemPayment
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}; 

export const useAuth = () => useContext(AuthContext);

