"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext"; 
import { models as initialModels } from "../data/models";

const AIContext = createContext();

export const AIProvider = ({ children }) => {
  const [aiModels, setAIModels] = useState(initialModels);
  const { user, processSystemPayment } = useAuth(); 

  // 1. Persistence Logic with Crash Protection
  useEffect(() => {
    const savedModels = localStorage.getItem("custom_models");
    if (savedModels) {
      try {
        const parsed = JSON.parse(savedModels);
        
        // Ensure every loaded model has at least an empty string for name to prevent .toLowerCase() errors
        const sanitizedParsed = parsed.map(m => ({
          ...m,
          name: m.name ?? "Untitled Agent",
          category: m.category ?? "General",
          creator: m.creator ?? "Unknown"
        }));

        setAIModels(() => {
          const combined = [...initialModels, ...sanitizedParsed];
          // Use a Map to ensure unique IDs
          const uniqueMap = new Map(combined.map(m => [m.id, m]));
          return Array.from(uniqueMap.values());
        });
      } catch (err) {
        console.error("Failed to parse saved models:", err);
      }
    }
  }, []);

  // Helper to persist models (now saves all models so we keep state changes to initial models)
  const saveModels = (updatedList) => {
    localStorage.setItem("custom_models", JSON.stringify(updatedList));
  };

  // 2. Add Model with Ownership
  const addModel = (model) => {
    // Force lowercase protection and ownership at the point of creation
    const newModel = {
      ...model,
      name: model.name || "Untitled Agent",
      creator: user?.name || "Anonymous", // Automatically assign current user as creator
      id: model.id || Date.now().toString(), // Ensure ID is a string
    };

    setAIModels(prev => {
      if (prev.find(m => m.id === newModel.id)) return prev; 
      const updated = [...prev, newModel];
      saveModels(updated);
      return updated;
    });
  };

  // 3. Remove Model
  const removeModel = (id) => {
    setAIModels(prev => {
      const updated = prev.filter(m => m.id !== id);
      saveModels(updated);
      return updated;
    });
  };

  // 4. Update Agent Price (Secondary Market Resale)
  const updateAgentPrice = (id, newPrice) => {
    setAIModels(prev => {
      const updated = prev.map(m => {
        if (m.id === id) {
          return { ...m, buyPrice: Number(newPrice) };
        }
        return m;
      });
      saveModels(updated);
      return updated;
    });
  };

  // 4. Simulated Smart Contract Execution for Transactions & Royalties (Finalization phase)
  const finalizeTransfer = (agentId, newOwnerName, mode, price) => {
    // 1. Process Royalties OUTSIDE the state updater to avoid React rendering conflicts
    const modelToUpdate = aiModels.find(m => m.id === agentId);
    if (modelToUpdate && processSystemPayment) {
      const currentOwner = modelToUpdate.owner || modelToUpdate.creator;
      const isSecondarySale = currentOwner !== modelToUpdate.creator;
      
      if (isSecondarySale) {
        // Distribute 5% to original creator, 95% to current owner
        const royalty = price * 0.05;
        const sellerRevenue = price * 0.95;
        processSystemPayment(modelToUpdate.creator, royalty);
        processSystemPayment(currentOwner, sellerRevenue);
      } else {
        // 100% to creator
        processSystemPayment(modelToUpdate.creator, price);
      }
    } else if (!modelToUpdate) {
      return false; // Agent not found
    }

    setAIModels(prev => {
      const updated = prev.map(m => {
        if (m.id === agentId) {
          const currentOwner = m.owner || m.creator;

          // 2. Record Transaction History (Provenance)
          const newHistoryItem = {
            action: mode === 'rent' ? 'Rented' : mode === 'subscription' ? 'Subscribed' : 'Bought',
            from: currentOwner,
            to: newOwnerName,
            amount: price,
            date: new Date().toISOString().split('T')[0]
          };

          const newHistory = [...(m.history || []), newHistoryItem];

          // 3. Update Model
          return {
            ...m,
            owner: mode === 'buy' ? newOwnerName : currentOwner, // Only full buy changes permanent owner
            isBought: mode === 'buy' ? true : m.isBought,
            isRented: (mode === 'rent' || mode === 'subscription') ? true : m.isRented,
            history: newHistory,
            healthScore: Math.min((m.healthScore || 100) + 1, 100) // Small health boost on activity
          };
        }
        return m;
      });
      
      saveModels(updated);
      return updated;
    });
    return true;
  };

  return (
    <AIContext.Provider value={{ aiModels, addModel, removeModel, updateAgentPrice, finalizeTransfer, executeSmartContract: finalizeTransfer, user }}>
      {children}
    </AIContext.Provider>
  );
};

export const useAI = () => useContext(AIContext);