"use client";
import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useRegion } from "../../contexts/RegionContext";
import { useModal } from "../../contexts/ModalContext";
import Link from "next/link";

export default function Wallet() {
  const { user, addFunds } = useAuth();
  const { formatPrice, t } = useRegion();
  const { showAlert } = useModal();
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
      showAlert("Invalid Amount", "Please enter a valid numeric value for your fund injection.");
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
            MY <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-green-400">{t('wallet').toUpperCase()}</span>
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
            <h2 className="text-green-300 font-bold uppercase tracking-widest text-[10px] mb-2">{t('walletBalance')}</h2>
            <div className="flex items-end gap-2">
              <span className="text-white text-6xl font-black tracking-tighter">
                {formatPrice(user.walletBalance || 0)}
              </span>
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

        {/* Transaction History Section */}
        <div className="mt-12 pt-10 border-t border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-xl text-white tracking-tight uppercase">History</h3>
            <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Latest 10 Transactions</span>
          </div>

          <div className="space-y-4">
            {!user.transactions || user.transactions.length === 0 ? (
              <div className="text-center py-10 bg-white/5 rounded-3xl border border-white/5">
                <p className="text-white/40 text-sm font-medium tracking-wide">No transactions recorded yet.</p>
              </div>
            ) : (
              user.transactions.slice(0, 10).map((tx, idx) => (
                <div key={tx.id || idx} className="flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                      tx.amount > 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {tx.type === 'Income' ? '💰' : tx.type === 'Deposit' ? '📥' : '📤'}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-white">{tx.description || tx.type}</p>
                      <p className="text-[10px] text-white/50 font-medium uppercase tracking-wider">{new Date(tx.date).toLocaleDateString()} • {tx.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-black text-lg ${tx.amount > 0 ? 'text-green-400' : 'text-white'}`}>
                      {tx.amount > 0 ? '+' : ''}{formatPrice(tx.amount)}
                    </p>
                    <span className="text-[9px] text-white/40 font-mono">{tx.id?.slice(-8)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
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
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200] flex items-center justify-center p-6">
          <div id="receipt-modal" className="bg-black border border-green-500/30 rounded-[32px] w-full max-w-[280px] p-6 relative shadow-[0_0_50px_rgba(0,0,0,1)] overflow-hidden font-mono text-white/80 animate-receipt-unfold flex flex-col items-center">
            
            {/* Animated Scanline Effect */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
              <div className="w-full h-[2px] bg-green-400 animate-scanline shadow-[0_0_15px_rgba(34,197,94,1)]"></div>
            </div>

            {/* Holographic background effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-transparent to-green-500/5 pointer-events-none"></div>
            
            <div className="text-center mb-4 pb-4 border-b border-white/10 border-dashed relative z-10 w-full">
              <div className="w-10 h-10 bg-green-500/20 text-green-400 rounded-xl flex items-center justify-center text-xl mx-auto mb-2 shadow-[0_0_20px_rgba(34,197,94,0.4)] -rotate-3">
                💰
              </div>
              <h2 className="text-lg font-black text-white tracking-[0.2em] uppercase italic">Injected</h2>
              <p className="text-[8px] text-green-400 mt-1 font-black tracking-widest uppercase">Altar Treasury</p>
            </div>

            <div className="space-y-3 text-[9px] relative z-10 uppercase tracking-wider w-full">
              <div className="flex justify-between items-center p-1">
                <span className="text-white/40">ID:</span>
                <span className="font-bold text-white">{receiptData.id}</span>
              </div>
              <div className="flex justify-between items-center p-1">
                <span className="text-white/40">DATE:</span>
                <span className="font-bold text-white">{receiptData.date}</span>
              </div>
              <div className="flex justify-between items-center p-1">
                <span className="text-white/40">TYPE:</span>
                <span className="font-bold text-white uppercase italic">{receiptData.type}</span>
              </div>
              <div className="flex justify-between items-center p-1">
                <span className="text-white/40">NET:</span>
                <span className="font-bold text-white">{receiptData.method}</span>
              </div>
              <div className="flex justify-between items-center p-2 mt-2 rounded-xl bg-green-500/10 border border-green-500/20">
                <span className="text-[8px] text-green-400 font-black">STATUS:</span>
                <span className="font-black text-green-400 animate-pulse">{receiptData.status}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 border-dashed flex flex-col items-center relative z-10 w-full text-center">
              <span className="text-[9px] text-white/30 uppercase tracking-[0.3em] mb-1">Injected</span>
              <span className="text-3xl font-black text-green-400">
                +{formatPrice(receiptData.amount)}
              </span>
            </div>

            <div className="flex flex-col gap-2 w-full mt-6 relative z-10">
              <button 
                onClick={() => window.print()}
                className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 py-2 rounded-xl font-bold text-[8px] uppercase tracking-widest transition-all"
              >
                Take Screenshot / PDF
              </button>
              <button 
                onClick={() => setReceiptData(null)}
                className="w-full bg-green-500/20 border border-green-500/40 hover:bg-green-500/30 text-green-400 py-3 rounded-2xl font-black text-[10px] uppercase tracking-[0.4em] transition-all hover:shadow-[0_0_20px_rgba(34,197,94,0.2)] active:scale-95"
              >
                PROCEED
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}