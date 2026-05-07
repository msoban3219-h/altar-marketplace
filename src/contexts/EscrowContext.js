"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useAI } from "./AIContext";

const EscrowContext = createContext();

export const EscrowProvider = ({ children }) => {
  const [escrows, setEscrows] = useState([]);
  const { processSystemPayment, user } = useAuth();
  const { finalizeTransfer } = useAI();

  useEffect(() => {
    const saved = localStorage.getItem("escrow_transactions");
    if (saved) {
      try {
        setEscrows(JSON.parse(saved));
      } catch (err) {
        console.error("Failed to parse escrow transactions:", err);
      }
    }
  }, []);

  const saveEscrows = (newEscrows) => {
    setEscrows(newEscrows);
    localStorage.setItem("escrow_transactions", JSON.stringify(newEscrows));
  };

  const initiateEscrow = (buyerName, sellerName, agentId, amount, mode, agentName) => {
    const newEscrow = {
      id: Date.now().toString() + Math.floor(Math.random() * 1000),
      buyerName,
      sellerName,
      agentId,
      agentName,
      amount,
      mode,
      status: "pending", // pending, completed, cancelled
      createdAt: new Date().toISOString()
    };
    
    // Note: Deducting funds from buyer is handled in AuthContext/Cart.
    // This just registers the escrow record.
    const updated = [...escrows, newEscrow];
    saveEscrows(updated);
    return newEscrow;
  };

  const releaseFunds = (escrowId) => {
    const escrow = escrows.find(e => e.id === escrowId);
    if (!escrow || escrow.status !== "pending") return false;

    // finalizeTransfer handles the actual ownership change AND paying out to the seller/creator
    const success = finalizeTransfer(escrow.agentId, escrow.buyerName, escrow.mode, escrow.amount);
    
    if (success) {
      const updated = escrows.map(e => e.id === escrowId ? { ...e, status: "completed", completedAt: new Date().toISOString() } : e);
      saveEscrows(updated);
      return true;
    }
    return false;
  };

  const cancelEscrow = (escrowId) => {
    const escrow = escrows.find(e => e.id === escrowId);
    if (!escrow || escrow.status !== "pending") return false;

    // Refund the buyer
    if (processSystemPayment) {
        processSystemPayment(escrow.buyerName, escrow.amount);
    }

    const updated = escrows.map(e => e.id === escrowId ? { ...e, status: "cancelled", cancelledAt: new Date().toISOString() } : e);
    saveEscrows(updated);
    return true;
  };

  return (
    <EscrowContext.Provider value={{ escrows, initiateEscrow, releaseFunds, cancelEscrow }}>
      {children}
    </EscrowContext.Provider>
  );
};

export const useEscrow = () => useContext(EscrowContext);
