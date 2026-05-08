"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const MessageContext = createContext();

export const MessageProvider = ({ children }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load messages from MongoDB on mount
  useEffect(() => {
    fetch('/api/db?key=user_messages')
      .then(res => res.json())
      .then(data => {
        if (data.value) {
          setMessages(data.value);
        }
        setIsLoaded(true);
      })
      .catch(err => {
        console.error("Failed to load messages:", err);
        setIsLoaded(true);
      });
  }, []);

  // Save messages to MongoDB whenever they change
  useEffect(() => {
    if (isLoaded) {
      fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'user_messages', value: messages }) });
    }
  }, [messages, isLoaded]);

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

