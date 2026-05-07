"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const MessageContext = createContext();

export const MessageProvider = ({ children }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);

  // Load messages from localStorage on mount
  useEffect(() => {
    const storedMessages = localStorage.getItem("user_messages");
    if (storedMessages) {
      setMessages(JSON.parse(storedMessages));
    }
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("user_messages", JSON.stringify(messages));
  }, [messages]);

  // Send a direct message
  const sendMessage = (toUsername, text) => {
    if (!user) return false;

    const newMessage = {
      id: Date.now().toString(),
      from: user.name,
      to: toUsername,
      text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMessage]);
    return true;
  };

  // Get conversation between the current user and another user
  const getConversation = (otherUsername) => {
    if (!user) return [];
    return messages.filter(
      (m) => (m.from === user.name && m.to === otherUsername) ||
        (m.from === otherUsername && m.to === user.name)
    ).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  };

  return (
    <MessageContext.Provider value={{ messages, sendMessage, getConversation }}>
      {children}
    </MessageContext.Provider>
  );
};

export const useMessages = () => useContext(MessageContext);
