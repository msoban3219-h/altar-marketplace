"use client";
import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import Link from "next/link";

export default function Wallet() {
  const { user, addFunds } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState("");
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [receiptData, setReceiptData] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black p-6 font-sans text-white">
        <div className="bg-black/80 backdrop-blur-xl p-10 rounded-[40px] shadow-2xl border border-white/10 text-center max-w-sm">
          <h2 className="text-2xl font-black text-white">Access Denied</h2>
          <button
            className="w-full mt-8 bg-gradient-to-r from-green-500 to-green-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-green-500/20"
            onClick={() => window.location.href = '/signin'}
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  const handleTopUp = (e) => {
    e.preventDefault();
    const amount = parseFloat(topUpAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    addFunds(amount);
    
    setReceiptData({
      id: `TX-${Date.now().toString().slice(-8)}`,
      type: "Wallet Fund Injection",
      amount: amount,
      method: paymentMethod.toUpperCase(),
      date: new Date().toLocaleString(),
      status: "COMPLETED"
    });

    setShowTopUpModal(false);
    setTopUpAmount("");
  };

  return (
    <div className="min-h-screen bg-black p-6 pb-24 font-sans text-white flex flex-col items-center relative overflow-hidden">
      {/* Deep Space Glowing Background Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-green-500/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>

      {/* Wallet Card */}
      <div className="w-full max-w-2xl bg-black/60 backdrop-blur-xl shadow-2xl rounded-[48px] border border-white/10 p-12 mt-20 mb-12 relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 shadow-sm mb-4">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.8)]"></span>
            <span className="text-[10px] font-bold text-green-300 uppercase tracking-widest">Altar Secure Pay</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter">
            MY <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-green-400">WALLET</span>
          </h1>
          <p className="text-white/60 font-bold uppercase tracking-widest text-[10px] mt-2">
            Secure Funds Management
          </p>
        </div>

        {/* Balance Display */}
        <div className="bg-gradient-to-br from-green-900/40 to-black p-10 rounded-[40px] shadow-2xl border border-white/5 relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v2h-2zm0 4h2v6h-2z" />
            </svg>
          </div>
          <div className="relative z-10">
            <h2 className="text-green-300 font-bold uppercase tracking-widest text-[10px] mb-2">Available Balance</h2>
            <div className="flex items-end gap-2">
              <span className="text-white text-6xl font-black tracking-tighter">
                ${(user.walletBalance || 0).toFixed(2)}
              </span>
              <span className="text-green-400 font-black text-lg mb-2">USD</span>
            </div>
            <div className="mt-8 flex justify-between items-center text-[10px] font-mono text-white/60">
              <span className="tracking-widest">ID: **** **** **** {user.id?.slice(-4) || "0000"}</span>
              <span className="uppercase bg-green-500/10 text-green-400 px-3 py-1 rounded-full font-black border border-green-500/20">System Active</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={() => setShowTopUpModal(true)}
            className="w-full bg-gradient-to-r from-green-500 to-green-500 text-white py-5 rounded-[22px] font-black text-lg shadow-xl shadow-green-500/20 hover:opacity-90 transition-all active:scale-[0.98]"
          >
            Add Funds
          </button>
        </div>
      </div>

      {/* Top-Up Modal */}
      {showTopUpModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
          <div className="bg-black border border-white/10 rounded-[48px] w-full max-w-lg p-10 relative shadow-2xl">
            <button onClick={() => setShowTopUpModal(false)} className="absolute top-8 right-8 text-white/60 hover:text-white font-black text-2xl transition-colors">✕</button>

            <h2 className="text-3xl font-black mb-2 tracking-tight text-white">Top Up Wallet</h2>
            <p className="text-white/60 text-sm font-medium mb-8">Inject funds into your Altar account.</p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {['card', 'bank', 'paypal', 'crypto'].map((method) => (
                <button
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`p-4 rounded-[24px] border-2 flex flex-col items-center gap-2 transition-all ${paymentMethod === method ? 'border-green-500 bg-green-500/10' : 'border-white/5 bg-white/5 hover:bg-white/10'}`}
                >
                  <span className="text-xl">
                    {method === 'bank' ? (
                      <svg viewBox="0 0 24 24" width="24" height="24" fill="white"><path d="M2 21h20v2H2v-2zm10-18L2 8h20L12 3zm-6 7h2v8H6v-8zm5 0h2v8h-2v-8zm5 0h2v8h-2v-8z" /></svg>
                    ) : method === 'paypal' ? (
                      <svg viewBox="0 0 24 24" width="24" height="24" fill="white"><path d="M7.5 21H3L5 6h6c3 0 5 1.5 4.5 4.5-.4 2.5-2 4.5-5 4.5H8l-1.5 6z" /></svg>
                    ) : method === 'crypto' ? (
                      <svg viewBox="0 0 24 24" width="24" height="24" fill="#F7931A"><circle cx="12" cy="12" r="12" fill="#F7931A" /><path d="M16 11c.4-1-.3-2-1.7-2h-1V7h-1.5v2h-1V7H10v2H8v1.5h1.2c.4 0 .5.2.5.5v5c0 .2-.1.4-.4.4H8v1.5h2v2h1.5v-2h1v2h1.5v-2c1.4 0 2.4-.7 2.2-2-.1-1-.8-1.5-1.5-1.7.5-.2 1-.7 1.2-1.3zm-3.5 3h-2v-2h2c.8 0 1 .5 1 1 0 .6-.2 1-1 1zm.5-3.5h-2.5v-2h2.5c.7 0 .8.5.8.8s-.1 1.2-.8 1.2z" fill="#FFF" /></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="24" height="24" fill="white"><rect x="2" y="5" width="20" height="14" rx="2" fill="#203040" /><circle cx="14" cy="12" r="4" fill="#EB001B" opacity="0.8" /><circle cx="18" cy="12" r="4" fill="#F79E1B" opacity="0.8" /></svg>
                    )}
                  </span>
                  <span className={`text-[9px] font-black uppercase tracking-widest ${paymentMethod === method ? 'text-green-400' : 'text-white/60'}`}>
                    {method}
                  </span>
                </button>
              ))}
            </div>

            <form className="space-y-6" onSubmit={handleTopUp}>
              <div>
                <label className="text-[10px] font-black text-green-400 uppercase tracking-widest ml-4 mb-2 block">Amount to Add (USD)</label>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl font-black text-green-500">$</span>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    placeholder="100.00"
                    className="w-full p-5 pl-12 bg-black rounded-3xl border border-white/10 font-bold text-2xl text-white outline-none focus:ring-2 ring-green-500/50"
                  />
                </div>
              </div>

              {paymentMethod === 'card' && (
                <div className="space-y-3">
                  <input type="text" required placeholder="Card Number" className="w-full p-4 bg-black rounded-2xl border border-white/10 font-bold text-white outline-none focus:ring-1 ring-green-500/50" />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" required placeholder="MM/YY" className="p-4 bg-black rounded-2xl border border-white/10 font-bold text-white outline-none focus:ring-1 ring-green-500/50" />
                    <input type="password" required placeholder="CVV" className="p-4 bg-black rounded-2xl border border-white/10 font-bold text-white outline-none focus:ring-1 ring-green-500/50" />
                  </div>
                </div>
              )}

              <button type="submit" className="w-full bg-gradient-to-r from-green-500 to-green-500 text-white py-5 rounded-[22px] font-black text-lg mt-6 shadow-xl shadow-green-500/20 active:scale-95 transition-all">
                Process Transaction
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptData && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[200] flex items-center justify-center p-6">
          <div className="bg-black border border-white/10 rounded-3xl w-full max-w-sm p-8 relative shadow-[0_0_50px_rgba(34,197,94,0.15)] overflow-hidden font-mono text-white/80">
            {/* Holographic background effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent pointer-events-none"></div>
            
            <div className="text-center mb-6 pb-6 border-b border-white/10 border-dashed relative z-10">
              <div className="w-12 h-12 bg-green-500/10 text-green-400 rounded-full flex items-center justify-center text-2xl mx-auto mb-3 shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                ✓
              </div>
              <h2 className="text-xl font-bold text-white tracking-widest uppercase">Transaction Receipt</h2>
              <p className="text-xs text-green-400 mt-1">Altar Secure Network</p>
            </div>

            <div className="space-y-4 text-sm relative z-10">
              <div className="flex justify-between">
                <span className="text-white/50">Receipt ID:</span>
                <span className="font-bold text-white">{receiptData.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Date:</span>
                <span className="font-bold text-white">{receiptData.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Type:</span>
                <span className="font-bold text-white">{receiptData.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Method:</span>
                <span className="font-bold text-white">{receiptData.method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Status:</span>
                <span className="font-bold text-green-400">{receiptData.status}</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/10 border-dashed flex justify-between items-end relative z-10">
              <span className="text-sm text-white/50 uppercase tracking-wider">Amount Paid</span>
              <span className="text-2xl font-black text-green-400">${receiptData.amount.toFixed(2)}</span>
            </div>

            <button 
              onClick={() => setReceiptData(null)}
              className="w-full mt-8 bg-white/5 border border-white/10 hover:bg-white/10 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all relative z-10"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}