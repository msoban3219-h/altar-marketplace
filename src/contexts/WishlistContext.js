"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useModal } from "./ModalContext";
import { useAI } from "./AIContext";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const { user } = useAuth();
  const { showAlert } = useModal();
  const { aiModels } = useAI();

  // Load wishlist from DB
  useEffect(() => {
    if (user) {
      fetch('/api/db?key=wishlists')
        .then(res => res.json())
        .then(data => {
          if (data.value) {
            const userWishlist = data.value.filter(item => item.userId === user.id);
            setWishlist(userWishlist);
          }
        })
        .catch(err => console.error("Wishlist load error:", err));
    }
  }, [user]);

  // Background check for availability notifications
  useEffect(() => {
    if (!user || wishlist.length === 0 || !aiModels || aiModels.length === 0) return;

    wishlist.forEach(item => {
      const currentModel = aiModels.find(m => String(m.id) === String(item.agentId));
      if (currentModel) {
        let notified = false;

        // Sold Out -> Available (Listed for Resell)
        if (item.status === "Sold Out" && currentModel.status === "Resell") {
          showAlert("Acquisition Alert", `Target acquired: ${item.agentName} is now listed for Resell!`);
          notified = true;
        }
        
        // Rent Out -> Available (Rental expired)
        if (item.status === "Rent Out" && (!currentModel.isRented || currentModel.status === "Available" || currentModel.status === "Resell")) {
          // Double check the rental end date if available
          const now = new Date();
          const rentalEnd = currentModel.rentUntil ? new Date(currentModel.rentUntil) : null;
          
          if (!rentalEnd || now > rentalEnd) {
            showAlert("Rental Update", `Sync complete: The rental period for ${item.agentName} has expired. It is now available.`);
            notified = true;
          }
        }

        if (notified) {
          removeFromWishlist(item.agentId);
        }
      }
    });
  }, [aiModels, user]);

  const addToWishlist = async (agent) => {
    if (!user) {
      showAlert("Authentication Required", "Please sign in to add agents to your wishlist.");
      return;
    }

    const newItem = {
      id: `WL-${Date.now()}`,
      userId: user.id,
      agentId: agent.id,
      agentName: agent.name,
      status: agent.status || (agent.isRented ? "Rent Out" : "Sold Out"),
      addedAt: new Date().toISOString()
    };

    try {
      const res = await fetch('/api/db?key=wishlists');
      const data = await res.json();
      const allWishlists = data.value || [];
      
      if (allWishlists.find(item => item.userId === user.id && item.agentId === agent.id)) {
        showAlert("Already Tracked", "This agent is already in your acquisition ledger.");
        return;
      }

      const updated = [...allWishlists, newItem];
      await fetch('/api/db', {
        method: 'POST',
        body: JSON.stringify({ action: 'set', key: 'wishlists', value: updated })
      });

      setWishlist(prev => [...prev, newItem]);
      showAlert("Transmission Received", `${agent.name} added to your tracking ledger. You will be notified of status changes.`);
    } catch (err) {
      console.error("Wishlist save error:", err);
    }
  };

  const removeFromWishlist = async (agentId) => {
    try {
      const res = await fetch('/api/db?key=wishlists');
      const data = await res.json();
      const allWishlists = data.value || [];
      
      const updated = allWishlists.filter(item => !(item.userId === user.id && String(item.agentId) === String(agentId)));
      await fetch('/api/db', {
        method: 'POST',
        body: JSON.stringify({ action: 'set', key: 'wishlists', value: updated })
      });

      setWishlist(prev => prev.filter(item => String(item.agentId) !== String(agentId)));
    } catch (err) {
      console.error("Wishlist remove error:", err);
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
