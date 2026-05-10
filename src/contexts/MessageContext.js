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
  const sendMessage = (toUsername, text, type = 'text', fileData = null) => {
    if (!user) return false;

    const newMessage = {
      id: Date.now().toString(),
      from: user.name,
      to: toUsername,
      text,
      type, // 'text', 'file', or 'voice'
      fileData, // base64 data for files/audio
      status: 'sent',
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

  // Mark messages from a specific user as seen
  const markAsSeen = (fromUsername) => {
    if (!user) return;
    setMessages((prev) => 
      prev.map(m => 
        (m.from === fromUsername && m.to === user.name && m.status !== 'seen') 
          ? { ...m, status: 'seen' } 
          : m
      )
    );
  };

  // Delete a message (Unsend)
  const deleteMessage = (id) => {
    setMessages((prev) => prev.filter(m => m.id !== id));
  };

  // Delete an entire conversation
  const deleteConversation = (otherUsername) => {
    if (!user) return;
    setMessages((prev) => 
      prev.filter(m => 
        !( (m.from === user.name && m.to === otherUsername) || (m.from === otherUsername && m.to === user.name) )
      )
    );
  };

  return (
    <MessageContext.Provider value={{ messages, sendMessage, getConversation, deleteMessage, markAsSeen, deleteConversation }}>
      {children}
    </MessageContext.Provider>
  );
};

export const useMessages = () => useContext(MessageContext);

