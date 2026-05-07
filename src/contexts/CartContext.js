"use client";
import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (item) => {
    setCartItems((prevItems) => {
      const itemId = item.id || item.model?.id;
      
      // Check if item already exists in cart
      if (!prevItems.find(i => (i.id || i.model?.id) === itemId)) {
        
        // DATA SANITIZATION: 
        // We force fallbacks here so that 'model.name.toLowerCase()' 
        // never fails in the Header or Cart components.
        const safeItem = {
          ...item,
          purchaseMode: item.purchaseMode || 'buy',
          // Ensure name and category are at least empty strings
          name: item.name || item.model?.name || "Unnamed AI",
          category: item.category || item.model?.category || "General",
        };

        return [...prevItems, safeItem];
      }
      return prevItems;
    });
  };

  const removeFromCart = (id) => {
    setCartItems((prevItems) => 
      prevItems.filter(item => (item.id || item.model?.id) !== id)
    );
  };

  // Function to switch between 'buy' (100% price) and 'rent' (20% price)
  const togglePurchaseMode = (id, mode) => {
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        const itemId = item.id || item.model?.id;
        return itemId === id ? { ...item, purchaseMode: mode } : item;
      })
    );
  };

  const updateRentDays = (id, days) => {
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        const itemId = item.id || item.model?.id;
        return itemId === id ? { ...item, rentDays: Number(days) } : item;
      })
    );
  };

  const clearCart = () => setCartItems([]);

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      addToCart, 
      removeFromCart, 
      togglePurchaseMode, 
      updateRentDays,
      clearCart 
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

