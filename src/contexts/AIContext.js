"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext"; 
import { models as initialModels } from "../data/models";

const AIContext = createContext();

export const AIProvider = ({ children }) => {
  const [aiModels, setAIModels] = useState([]);
  const { user, processSystemPayment } = useAuth(); 

  useEffect(() => {
    fetch('/api/db?key=custom_models')
      .then(res => res.json())
      .then(data => {
        let baseModels = initialModels;
        if (data.value) {
          try {
            const parsed = data.value;
            
            // Sanitize and ensure consistent structure
            const sanitizedParsed = parsed.map(m => ({
              ...m,
              name: m.name ?? "Untitled Agent",
              category: m.category ?? "General",
              creator: m.creator ?? "Unknown",
              id: String(m.id || Date.now() + Math.random())
            }));

            // Combine with initial models, ensuring unique IDs
            const combined = [...initialModels, ...sanitizedParsed];
            const uniqueMap = new Map();
            combined.forEach(m => {
              if (!uniqueMap.has(m.id)) {
                uniqueMap.set(m.id, m);
              }
            });
            setAIModels(Array.from(uniqueMap.values()));
          } catch (err) {
            console.error("Failed to parse saved models:", err);
            setAIModels(initialModels);
          }
        } else {
          setAIModels(initialModels);
        }
      })
      .catch(err => {
        console.error("Failed to fetch models:", err);
        setAIModels(initialModels);
      });
  }, []);

  // Helper to persist models
  const saveModels = (updatedList) => {
    fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'custom_models', value: updatedList }) });
  };

  const addModel = (model) => {
    const newModel = {
      ...model,
      name: model.name || "Untitled Agent",
      creator: user?.name || "Anonymous",
      id: model.id || Date.now().toString(),
      history: model.history || [],
      healthScore: model.healthScore || 100,
      rating: model.rating || 5.0,
      reviews: model.reviews || 0
    };

    setAIModels(prev => {
      if (prev.find(m => m.id === newModel.id)) return prev; 
      const updated = [...prev, newModel];
      saveModels(updated);
      return updated;
    });
  };

  const removeModel = (id) => {
    setAIModels(prev => {
      const updated = prev.filter(m => m.id !== id);
      saveModels(updated);
      return updated;
    });
  };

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

  const finalizeTransfer = (agentId, newOwnerName, mode, price) => {
    const modelToUpdate = aiModels.find(m => m.id === agentId);
    if (!modelToUpdate) return false;

    // Process Payments
    if (processSystemPayment) {
      const currentOwner = modelToUpdate.owner || modelToUpdate.creator;
      const isSecondarySale = currentOwner !== modelToUpdate.creator;
      
      if (isSecondarySale) {
        const royalty = price * 0.05;
        const sellerRevenue = price * 0.95;
        processSystemPayment(modelToUpdate.creator, royalty);
        processSystemPayment(currentOwner, sellerRevenue);
      } else {
        processSystemPayment(modelToUpdate.creator, price);
      }
    }

    setAIModels(prev => {
      const updated = prev.map(m => {
        if (m.id === agentId) {
          const currentOwner = m.owner || m.creator;
          const newHistoryItem = {
            action: mode === 'rent' ? 'Rented' : mode === 'subscription' ? 'Subscribed' : 'Bought',
            from: currentOwner,
            to: newOwnerName,
            amount: price,
            date: new Date().toISOString().split('T')[0]
          };

          return {
            ...m,
            owner: mode === 'buy' ? newOwnerName : m.owner, // Only 'buy' changes permanent owner
            isBought: mode === 'buy' ? true : m.isBought,
            isRented: (mode === 'rent' || mode === 'subscription') ? true : m.isRented,
            history: [...(m.history || []), newHistoryItem],
            healthScore: Math.min((m.healthScore || 100) + 1, 100)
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
    <AIContext.Provider value={{ 
      aiModels, 
      addModel, 
      removeModel, 
      updateAgentPrice, 
      finalizeTransfer, 
      executeSmartContract: finalizeTransfer, 
      user 
    }}>
      {children}
    </AIContext.Provider>
  );
}; 

export const useAI = () => useContext(AIContext);