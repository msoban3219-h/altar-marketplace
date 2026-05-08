"use client";
import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import { useAI } from "../../contexts/AIContext";
import { useEscrow } from "../../contexts/EscrowContext";

export default function Cart() {
  const { cartItems, removeFromCart, clearCart, togglePurchaseMode, updateRentDays } = useCart();
  const { user, deductFunds } = useAuth();
  const { executeSmartContract } = useAI();
  const { initiateEscrow } = useEscrow();
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [mounted, setMounted] = useState(false);

  // Smart Contract Visualizer state
  const [contractStage, setContractStage] = useState(0);
  const [isProcessingContract, setIsProcessingContract] = useState(false);
  
  // Receipt State
  const [receiptData, setReceiptData] = useState(null);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Real-time calculation of totals based on cartItems state
  const totals = useMemo(() => {
    if (!cartItems || cartItems.length === 0) {
      return { subtotal: 0, discountAmount: 0, serviceFee: 0, finalTotal: 0 };
    }

    const subtotal = cartItems.reduce((acc, item) => {
      const basePrice = Number(item.model?.buyPrice || item.price) || 0;
      const rentDays = item.rentDays || 1;
      // Rental rate: 5% of base price per day
      const price = item.purchaseMode === "rent" ? basePrice * 0.05 * rentDays :
        item.purchaseMode === "subscription" ? basePrice * 0.5 :
          basePrice;
      return acc + price;
    }, 0);

    const discountAmount = subtotal * appliedDiscount;
    const serviceFee = subtotal > 0 ? 2.50 : 0;
    const finalTotal = Math.max(0, subtotal - discountAmount + serviceFee);

    return { subtotal, discountAmount, serviceFee, finalTotal };
  }, [cartItems, appliedDiscount]);

  const handleApplyDiscount = () => {
    if (discountCode.toUpperCase() === "ALTAR20") {
      setAppliedDiscount(0.2);
      alert("Success! 20% Discount applied.");
    } else {
      alert("Invalid code. Use ALTAR20");
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-black pb-20 font-sans text-white">
      <div className="max-w-6xl mx-auto px-6 pt-12">
        <h1 className="text-4xl md:text-5xl font-black mb-12 tracking-tight">
          Checkout <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-green-400">Cart</span>
        </h1>

        {cartItems.length === 0 ? (
          <div className="bg-black rounded-[40px] border border-white/10 p-20 text-center shadow-lg">
            <h2 className="text-2xl font-black mb-4">Your cart is empty</h2>
            <Link href="/" className="inline-block bg-gradient-to-r from-green-600 to-green-400 text-white px-10 py-4 rounded-2xl font-black hover:shadow-lg hover:shadow-green-500/25 transition-all">
              Explore Models
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">

            {/* Left Side: Cart Items List */}
            <div className="lg:col-span-2 space-y-6">
              {cartItems.map((item) => {
                const itemId = item.id || item.model?.id;
                const isRenting = item.purchaseMode === "rent";
                const isSubscribed = item.purchaseMode === "subscription";
                const base = Number(item.model?.buyPrice || item.price) || 0;
                const rentDays = item.rentDays || 1;
                const displayPrice = isRenting ? base * 0.05 * rentDays : isSubscribed ? base * 0.5 : base;

                return (
                  <div key={itemId} className="bg-black rounded-3xl border border-white/5 p-6 flex gap-6 shadow-[0_8px_30px_rgb(0,0,0,0.4)] hover:border-green-500/30 transition-all duration-300 relative group">

                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromCart(itemId)}
                      className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-black text-white/60 hover:bg-green-500/10 hover:text-green-400 transition-all z-50 cursor-pointer border border-white/5"
                    >
                      <span className="text-lg font-bold">✕</span>
                    </button>

                    {/* Product Image */}
                    <div className="w-24 h-24 rounded-2xl bg-black overflow-hidden flex-shrink-0 border border-white/5 flex items-center justify-center">
                      {item.model?.image || item.image ? (
                        <img src={item.model?.image || item.image} className="w-full h-full object-cover" alt={item.model?.name} />
                      ) : (
                        <div className="text-green-400 font-black text-xl">AI</div>
                      )}
                    </div>

                    <div className="flex-grow">
                      <div className="flex justify-between items-start pr-12">
                        <div>
                          <h3 className="font-black text-xl text-white">{item.model?.name || item.name}</h3>
                          <p className="text-green-400 text-[10px] font-bold uppercase tracking-widest mt-1">
                            {item.model?.category || item.category} • Licensed
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-2xl tracking-tighter text-white">
                            ${displayPrice.toFixed(2)}
                          </p>
                          {isRenting && (
                            <span className="text-[10px] font-black text-green-400 uppercase tracking-widest bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded mt-1 inline-block">Rental</span>
                          )}
                          {isSubscribed && (
                            <span className="text-[10px] font-black text-green-400 uppercase tracking-widest bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded mt-1 inline-block">Subscription</span>
                          )}
                        </div>
                      </div>

                      {/* Functional Toggle Buttons */}
                      <div className="flex gap-2 mt-4 bg-black p-1 rounded-xl w-fit border border-white/5">
                        <button
                          onClick={() => togglePurchaseMode(itemId, 'buy')}
                          className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${!isRenting && !isSubscribed ? 'bg-black shadow-sm text-green-400 border border-white/10' : 'text-white/60 hover:text-white'
                            }`}
                        >
                          Full Buy
                        </button>
                        <button
                          onClick={() => togglePurchaseMode(itemId, 'subscription')}
                          className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${isSubscribed ? 'bg-black shadow-sm text-green-400 border border-white/10' : 'text-white/60 hover:text-white'
                            }`}
                        >
                          Subscription (50%)
                        </button>
                        <button
                          onClick={() => togglePurchaseMode(itemId, 'rent')}
                          className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${isRenting ? 'bg-black shadow-sm text-green-400 border border-white/10' : 'text-white/60 hover:text-white'
                            }`}
                        >
                          Rent Access
                        </button>
                      </div>

                      {/* Rent Days Selector */}
                      {isRenting && (
                        <div className="mt-4 flex items-center gap-3">
                          <label className="text-xs font-bold text-white/60 uppercase tracking-widest">Rent Duration:</label>
                          <select
                            className="bg-black border border-white/10 rounded-lg px-3 py-1.5 text-sm font-bold text-white outline-none cursor-pointer hover:border-green-500 transition-colors"
                            value={item.rentDays || 1}
                            onChange={(e) => updateRentDays(itemId, e.target.value)}
                          >
                            <option value="1">1 Day (5%)</option>
                            <option value="3">3 Days (15%)</option>
                            <option value="7">7 Days (35%)</option>
                            <option value="14">14 Days (70%)</option>
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Side: Summary Sidebar */}
            <div className="bg-black rounded-3xl border border-white/5 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] sticky top-28">
              <h2 className="text-2xl font-bold mb-8 text-white">Order Summary</h2>

              <div className="mb-8">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Discount Code"
                    className="flex-grow bg-black border border-white/10 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-green-500 text-white placeholder:text-gray-600 transition-colors"
                    onChange={(e) => setDiscountCode(e.target.value)}
                  />
                  <button onClick={handleApplyDiscount} className="bg-white text-black px-4 rounded-xl text-[10px] font-black uppercase hover:bg-gray-200 transition-colors">Apply</button>
                </div>
              </div>

              <div className="space-y-4 border-t border-white/10 pt-6">
                <div className="flex justify-between text-sm font-bold text-white/60 uppercase tracking-widest">
                  <span>Subtotal</span>
                  <span className="text-white/80">${totals.subtotal.toFixed(2)}</span>
                </div>
                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-sm font-bold text-green-400 uppercase tracking-widest">
                    <span>Discount (20%)</span>
                    <span>-${totals.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-white/60 uppercase tracking-widest">
                  <span>Service Fee</span>
                  <span className="text-white/80">${totals.serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-end pt-4 border-t border-white/10">
                  <span className="font-black uppercase tracking-[0.2em] text-[10px] text-white/70">Total Payable</span>
                  <span className="font-black text-4xl text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-green-400 tracking-tighter">${totals.finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => setShowPayment(true)}
                className="w-full bg-gradient-to-r from-green-600 to-green-400 hover:shadow-lg hover:shadow-green-500/25 text-white py-4 rounded-2xl font-bold text-lg mt-8 transition-all duration-300 hover:-translate-y-1 active:scale-95"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
          <div className="bg-black border border-white/10 rounded-[48px] w-full max-w-lg p-10 relative shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
            <button onClick={() => setShowPayment(false)} className="absolute top-8 right-8 text-white/60 hover:text-green-400 font-black text-2xl">✕</button>

            <h2 className="text-3xl font-black mb-2 tracking-tight text-white">Payment Method</h2>
            <p className="text-green-400 text-sm font-medium mb-8">Secure multi-channel gateway.</p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {['wallet', 'card', 'paypal', 'bank'].map((method) => (
                <button
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`p-4 rounded-[24px] border-2 flex flex-col items-center gap-2 transition-all ${paymentMethod === method ? 'border-green-500 bg-green-500/10' : 'border-white/5 bg-black hover:border-white/10'}`}
                >
                  <span className="text-xl">
                    {method === 'wallet' ? (
                      <svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M21 7H5c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h16v-14zm-3 8c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" fill="#06B6D4" /><path d="M21 5H5c-1.1 0-2 .9-2 2v2h18V7c0-1.1-.9-2-2-2z" fill="#4F46E5" /></svg>
                    ) : method === 'bank' ? (
                      <svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M2 21h20v2H2v-2zm10-18L2 8h20L12 3zm-6 7h2v8H6v-8zm5 0h2v8h-2v-8zm5 0h2v8h-2v-8z" fill="#9CA3AF" /><path d="M12 5l7 4H5l7-4z" fill="#6B7280" /></svg>
                    ) : method === 'paypal' ? (
                      <svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 21H3L5 6h6c3 0 5 1.5 4.5 4.5-.4 2.5-2 4.5-5 4.5H8l-1.5 6z" fill="#3B82F6" /><path d="M9.5 21H5l2-15h6c3 0 5 1.5 4.5 4.5-.4 2.5-2 4.5-5 4.5h-2.5l-1.5 6z" fill="#60A5FA" /></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="5" width="20" height="14" rx="2" fill="#374151" /><circle cx="14" cy="12" r="4" fill="#EF4444" opacity="0.8" /><circle cx="18" cy="12" r="4" fill="#F59E0B" opacity="0.8" /></svg>
                    )}
                  </span>
                  <span className={`text-[9px] font-black uppercase tracking-widest ${paymentMethod === method ? 'text-green-400' : 'text-white/60'}`}>
                    {method}
                  </span>
                </button>
              ))}
            </div>

            <form className="space-y-4" onSubmit={(e) => {
              e.preventDefault();

              if (!user) {
                alert("Please sign in to complete your purchase.");
                return;
              }

              if (paymentMethod === 'wallet') {
                if (user.walletBalance < totals.finalTotal) {
                  alert("Insufficient wallet balance.");
                  return;
                }
              }

              // Start the demo smart contract execution visualizer
              setIsProcessingContract(true);
              setContractStage(1);

              const stages = [
                { stage: 1, delay: 800 },
                { stage: 2, delay: 1800 },
                { stage: 3, delay: 2800 },
                { stage: 4, delay: 3800 },
                { stage: 5, delay: 4800 }
              ];

              stages.forEach(({ stage, delay }) => {
                setTimeout(() => setContractStage(stage), delay);
              });

              setTimeout(() => {
                if (paymentMethod === 'wallet') {
                  const success = deductFunds(totals.finalTotal);
                  if (success) {
                    cartItems.forEach(item => {
                      const itemId = item.id || item.model?.id;
                      const basePrice = Number(item.model?.buyPrice || item.price) || 0;
                      const rentDays = item.rentDays || 1;
                      const price = item.purchaseMode === "rent" ? basePrice * 0.05 * rentDays :
                        item.purchaseMode === "subscription" ? basePrice * 0.5 :
                          basePrice;

                      const seller = item.model?.creator || item.creator || "Unknown";
                      const agentName = item.model?.name || item.name || "Unknown Agent";

                      initiateEscrow(user.name, seller, itemId, price, item.purchaseMode || "buy", agentName);
                    });
                  } else {
                    alert("Wallet deduction failed during contract execution.");
                    setIsProcessingContract(false);
                    return;
                  }
                } else {
                  cartItems.forEach(item => {
                    const itemId = item.id || item.model?.id;
                    const basePrice = Number(item.model?.buyPrice || item.price) || 0;
                    const rentDays = item.rentDays || 1;
                    const price = item.purchaseMode === "rent" ? basePrice * 0.05 * rentDays :
                      item.purchaseMode === "subscription" ? basePrice * 0.5 :
                        basePrice;

                    const seller = item.model?.creator || item.creator || "Unknown";
                    const agentName = item.model?.name || item.name || "Unknown Agent";

                    initiateEscrow(user?.name || "Anonymous", seller, itemId, price, item.purchaseMode || "buy", agentName);
                  });
                }

                setIsProcessingContract(false);
                setContractStage(0);
                
                // Show Escrow info but also generate Receipt
                setReceiptData({
                  id: `ESC-${Date.now().toString().slice(-8)}`,
                  type: "Smart Contract Escrow",
                  amount: totals.finalTotal,
                  method: paymentMethod.toUpperCase(),
                  items: cartItems.map(item => item.model?.name || item.name).join(", "),
                  date: new Date().toLocaleString(),
                  status: "FUNDS LOCKED"
                });

                clearCart();
                setShowPayment(false);
              }, 5500);
            }}>
              {paymentMethod === 'wallet' && (
                <div className="bg-black p-6 rounded-2xl border border-white/5 flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-widest text-white/60">Current Balance</span>
                  <span className="text-xl font-black text-white">${user ? (user.walletBalance || 0).toFixed(2) : '0.00'}</span>
                </div>
              )}
              {paymentMethod === 'card' && (
                <div className="space-y-3">
                  <input type="text" required placeholder="Card Number" className="w-full p-4 bg-black rounded-2xl border border-white/5 font-bold outline-none text-white focus:border-green-500 transition-colors" />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" required placeholder="MM/YY" className="p-4 bg-black rounded-2xl border border-white/5 font-bold outline-none text-white focus:border-green-500 transition-colors" />
                    <input type="password" required placeholder="CVV" className="p-4 bg-black rounded-2xl border border-white/5 font-bold outline-none text-white focus:border-green-500 transition-colors" />
                  </div>
                </div>
              )}
              <button type="submit" className="w-full bg-gradient-to-r from-green-600 to-green-400 text-white py-5 rounded-[22px] font-black text-lg mt-6 shadow-xl shadow-green-500/20 active:scale-95 transition-all">
                Authorize ${totals.finalTotal.toFixed(2)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Smart Contract Execution Modal */}
      {isProcessingContract && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[200] flex items-center justify-center p-6 flex-col">
          <div className="w-20 h-20 border-4 border-white/10 border-t-green-400 rounded-full animate-spin mb-8"></div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-10 tracking-tight text-center">Executing Smart Contract</h2>

          <div className="w-full max-w-md bg-black p-8 rounded-3xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] space-y-6">
            <div className={`flex items-center gap-4 transition-opacity duration-500 ${contractStage >= 1 ? 'opacity-100' : 'opacity-20'}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${contractStage > 1 ? 'bg-green-400 text-black' : 'bg-white/10 text-white'}`}>✓</span>
              <span className="text-sm font-bold text-white/80 uppercase tracking-widest">Verifying Identity Nodes</span>
            </div>
            <div className={`flex items-center gap-4 transition-opacity duration-500 ${contractStage >= 2 ? 'opacity-100' : 'opacity-20'}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${contractStage > 2 ? 'bg-green-400 text-black' : 'bg-white/10 text-white'}`}>✓</span>
              <span className="text-sm font-bold text-white/80 uppercase tracking-widest">Locking Escrow Funds</span>
            </div>
            <div className={`flex items-center gap-4 transition-opacity duration-500 ${contractStage >= 3 ? 'opacity-100' : 'opacity-20'}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${contractStage > 3 ? 'bg-green-400 text-black' : 'bg-white/10 text-white'}`}>✓</span>
              <span className="text-sm font-bold text-white/80 uppercase tracking-widest">Generating Escrow Contract</span>
            </div>
            <div className={`flex items-center gap-4 transition-opacity duration-500 ${contractStage >= 4 ? 'opacity-100' : 'opacity-20'}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${contractStage > 4 ? 'bg-green-400 text-black' : 'bg-white/10 text-white'}`}>✓</span>
              <span className={`text-sm font-bold uppercase tracking-widest ${contractStage >= 4 ? 'text-green-400' : 'text-white/80'}`}>Awaiting Delivery Confirmation</span>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptData && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[300] flex items-center justify-center p-6">
          <div className="bg-black border border-white/10 rounded-3xl w-full max-w-sm p-8 relative shadow-[0_0_50px_rgba(34,197,94,0.15)] overflow-hidden font-mono text-white/80">
            {/* Holographic background effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent pointer-events-none"></div>
            
            <div className="text-center mb-6 pb-6 border-b border-white/10 border-dashed relative z-10">
              <div className="w-12 h-12 bg-green-500/10 text-green-400 rounded-full flex items-center justify-center text-2xl mx-auto mb-3 shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                ✓
              </div>
              <h2 className="text-xl font-bold text-white tracking-widest uppercase">Escrow Receipt</h2>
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
                <span className="font-bold text-white text-right w-1/2">{receiptData.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Items:</span>
                <span className="font-bold text-white text-right w-1/2 truncate">{receiptData.items}</span>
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
              <span className="text-sm text-white/50 uppercase tracking-wider">Amount Locked</span>
              <span className="text-2xl font-black text-green-400">${receiptData.amount.toFixed(2)}</span>
            </div>

            <div className="mt-4 text-center">
              <p className="text-[9px] text-white/40 uppercase tracking-widest leading-relaxed">
                Funds are locked in a secure smart contract. Please confirm delivery in your profile to release to seller.
              </p>
            </div>

            <button 
              onClick={() => setReceiptData(null)}
              className="w-full mt-6 bg-white/5 border border-white/10 hover:bg-white/10 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all relative z-10"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

