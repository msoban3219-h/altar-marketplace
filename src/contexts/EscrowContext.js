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
    fetch('/api/db?key=escrow_transactions')
      .then(res => res.json())
      .then(data => {
        if (data.value) {
          setEscrows(data.value);
        }
      })
      .catch(err => {
        console.error("Failed to load escrow transactions:", err);
      });
  }, []);

  const saveEscrows = (newEscrows) => {
    setEscrows(newEscrows);
    fetch('/api/db', { method: 'POST', body: JSON.stringify({ action: 'set', key: 'escrow_transactions', value: newEscrows }) });
  };

  const initiateEscrow = (buyerName, sellerName, agentId, amount, mode, agentName, rentDays = 1) => {
    const newEscrow = {
      id: Date.now().toString() + Math.floor(Math.random() * 1000),
      buyerName,
      sellerName,
      agentId,
      agentName,
      amount,
      mode,
      rentDays,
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
    const success = finalizeTransfer(escrow.agentId, escrow.buyerName, escrow.mode, escrow.amount, escrow.rentDays);
    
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
