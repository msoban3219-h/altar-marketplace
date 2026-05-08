"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load cart from MongoDB on mount
  useEffect(() => {
    fetch('/api/db?key=cart')
      .then(res => res.json())
      .then(data => {
        if (data.value) {
          setCartItems(data.value);
        }
        setIsLoaded(true);
      })
      .catch(err => {
        console.error("Failed to load cart:", err);
        setIsLoaded(true);
      });
  }, []);

  // Save cart to MongoDB whenever it changes (after initial load)
  useEffect(() => {
    if (isLoaded) {
      fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'cart', value: cartItems }) });
    }
  }, [cartItems, isLoaded]);

  const addToCart = (item) => {
    setCartItems((prevItems) => {
      const itemId = String(item.id || item.model?.id);
      
      if (!prevItems.find(i => String(i.id || i.model?.id) === itemId)) {
        const safeItem = {
          ...item,
          id: itemId,
          purchaseMode: item.purchaseMode || 'buy',
          name: item.name || item.model?.name || "Unnamed AI",
          category: item.category || item.model?.category || "General",
          price: Number(item.price || item.model?.buyPrice || 0),
          rentDays: item.rentDays || 1
        };

        return [...prevItems, safeItem];
      }
      return prevItems;
    });
  };

  const removeFromCart = (id) => {
    const stringId = String(id);
    setCartItems((prevItems) => 
      prevItems.filter(item => String(item.id || item.model?.id) !== stringId)
    );
  };

  const togglePurchaseMode = (id, mode) => {
    const stringId = String(id);
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        const itemId = String(item.id || item.model?.id);
        return itemId === stringId ? { ...item, purchaseMode: mode } : item;
      })
    );
  };

  const updateRentDays = (id, days) => {
    const stringId = String(id);
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        const itemId = String(item.id || item.model?.id);
        return itemId === stringId ? { ...item, rentDays: Number(days) } : item;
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



