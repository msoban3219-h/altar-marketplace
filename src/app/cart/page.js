"use client";
import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import { useAI } from "../../contexts/AIContext";
import { useEscrow } from "../../contexts/EscrowContext";
import { useRegion } from "../../contexts/RegionContext";
import { useModal } from "../../contexts/ModalContext";

export default function Cart() {
  const { cartItems, removeFromCart, clearCart, togglePurchaseMode, updateRentDays, applyDiscount } = useCart();
  const { user, deductFunds } = useAuth();
  const { executeSmartContract } = useAI();
  const { initiateEscrow } = useEscrow();
  const { formatPrice, t } = useRegion();
  const { showAlert } = useModal();
  const [showPayment, setShowPayment] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [discountCode, setDiscountCode] = useState("");
  const [mounted, setMounted] = useState(false);

  // Sync selectedId with first item if none selected
  useEffect(() => {
    if (cartItems.length > 0 && !selectedId) {
      setSelectedId(cartItems[0].id || cartItems[0].model?.id);
    }
  }, [cartItems, selectedId]);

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
    const selectedItem = cartItems.find(i => (i.id || i.model?.id) === selectedId);
    if (!selectedItem) {
      return { subtotal: 0, discountAmount: 0, serviceFee: 0, finalTotal: 0 };
    }

    const price = Number(selectedItem.price) || 0;
    const rentDays = selectedItem.rentDays || 1;
    const subtotal = selectedItem.purchaseMode === "rent" ? price * rentDays : price;
    const discountAmount = selectedItem.discountApplied ? (subtotal * (selectedItem.discountApplied / 100)) : 0;
    const serviceFee = subtotal > 0 ? 2.50 : 0;
    const finalTotal = Math.max(0, subtotal - discountAmount + serviceFee);

    return { subtotal, discountAmount, serviceFee, finalTotal };
  }, [cartItems, selectedId]);

  const handleApplyDiscount = () => {
    if (!discountCode) return;

    let found = false;
    cartItems.forEach(item => {
      if (applyDiscount(item.id || item.model?.id, discountCode)) {
        found = true;
      }
    });

    if (found) {
      showAlert("Promotion Applied", "The discount sequence has been successfully synchronized with your cart.");
    } else {
      showAlert("Invalid Sequence", "This code does not match any active promotion for the items in your cart.");
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-black pb-20 font-sans text-white">
      <div className="max-w-6xl mx-auto px-6 pt-32">
        <h1 className="text-4xl md:text-5xl font-black mb-12 tracking-tight">
          {t('checkout')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-green-400">{t('cart')}</span>
        </h1>

        {!user ? (
          <div className="bg-black rounded-[40px] border border-white/10 p-20 text-center shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-50"></div>
            <div className="relative z-10">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-green-500/20 group-hover:scale-110 transition-transform duration-500">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              </div>
              <h2 className="text-3xl font-black mb-4 tracking-tight">Access <span className="text-green-500">Restricted</span></h2>
              <p className="text-white/40 text-sm font-bold uppercase tracking-[0.3em] mb-10 max-w-sm mx-auto">Please establish a digital presence to manage your AI fleet.</p>
              <div className="flex flex-col md:flex-row gap-4 justify-center">
                <Link href="/signin" className="bg-white text-black px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-green-400 transition-all">Sign In</Link>
                <Link href="/signup" className="bg-black border border-white/10 text-white/60 px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:border-white/40 hover:text-white transition-all">Create Account</Link>
              </div>
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="bg-black rounded-[40px] border border-white/10 p-20 text-center shadow-lg">
            <h2 className="text-2xl font-black mb-4">{t('cartEmpty')}</h2>
            <Link href="/" className="inline-block bg-gradient-to-r from-green-600 to-green-400 text-white px-10 py-4 rounded-2xl font-black hover:shadow-lg hover:shadow-green-500/25 transition-all">
              {t('exploreModels')}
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
                const base = Number(item.price) || 0;
                const rentDays = item.rentDays || 1;
                const displayPrice = isRenting ? base * rentDays : base;

                return (
                  <div
                    key={itemId}
                    onClick={() => setSelectedId(itemId)}
                    className={`bg-black rounded-3xl border p-6 flex gap-6 shadow-[0_8px_30px_rgb(0,0,0,0.4)] transition-all duration-300 relative group cursor-pointer ${selectedId === itemId ? 'border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.2)]' : 'border-white/5 hover:border-white/20'
                      }`}
                  >
                    {/* Selection Indicator */}
                    {selectedId === itemId && (
                      <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-12 bg-green-500 rounded-r-full shadow-[4px_0_15px_rgba(34,197,94,0.4)]"></div>
                    )}

                    {/* Remove Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromCart(itemId);
                        if (selectedId === itemId) setSelectedId(null);
                      }}
                      className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-black text-white/60 hover:bg-red-500/10 hover:text-red-400 transition-all z-50 cursor-pointer border border-white/5"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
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
                            {formatPrice(displayPrice)}
                          </p>
                          {isRenting && (
                            <span className="text-[10px] font-black text-green-400 uppercase tracking-widest bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded mt-1 inline-block">Rental</span>
                          )}
                          {isSubscribed && (
                            <span className="text-[10px] font-black text-green-400 uppercase tracking-widest bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded mt-1 inline-block">Subscription</span>
                          )}
                          {item.discountApplied > 0 && (
                            <div className="mt-1">
                              <span className="text-[10px] font-black text-white bg-green-600 px-2 py-0.5 rounded animate-pulse">-{item.discountApplied}% OFF</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Functional Toggle Buttons */}
                      <div className="flex gap-2 mt-4 bg-black p-1 rounded-xl w-fit border border-white/5">
                        {(!item.model?.modes || item.model?.modes.buy) && (
                          <button
                            onClick={() => togglePurchaseMode(itemId, 'buy')}
                            className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${!isRenting && !isSubscribed ? 'bg-black shadow-sm text-green-400 border border-white/10' : 'text-white/60 hover:text-white'
                              }`}
                          >
                            Full Buy
                          </button>
                        )}
                        {(!item.model?.modes || item.model?.modes.subscription) && (
                          <button
                            onClick={() => togglePurchaseMode(itemId, 'subscription')}
                            className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${isSubscribed ? 'bg-black shadow-sm text-green-400 border border-white/10' : 'text-white/60 hover:text-white'
                              }`}
                          >
                            Subscription
                          </button>
                        )}
                        {(!item.model?.modes || item.model?.modes.rent) && (
                          <button
                            onClick={() => togglePurchaseMode(itemId, 'rent')}
                            className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${isRenting ? 'bg-black shadow-sm text-green-400 border border-white/10' : 'text-white/60 hover:text-white'
                              }`}
                          >
                            Rent Access
                          </button>
                        )}
                      </div>

                      {/* Rent Days Selector */}
                      {isRenting && (
                        <div className="mt-4 flex items-center gap-4">
                          <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Rent Duration:</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="1"
                              max="365"
                              className="bg-black border border-white/10 rounded-xl w-20 px-3 py-2 text-sm font-black text-green-400 outline-none focus:border-green-500 transition-all text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              value={item.rentDays}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === "") {
                                  updateRentDays(itemId, "");
                                } else {
                                  // Parse as int to strip leading zeros, then update
                                  updateRentDays(itemId, parseInt(val, 10));
                                }
                              }}
                              placeholder="0"
                            />
                            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest bg-white/5 px-3 py-2 rounded-xl border border-white/5">Days</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Side: Summary Sidebar */}
            <div className="bg-black rounded-3xl border border-white/5 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] sticky top-28">
              <h2 className="text-2xl font-bold mb-8 text-white">{t('orderSummary')}</h2>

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
                  <span>{t('subtotal')}</span>
                  <span className="text-white/80">{formatPrice(totals.subtotal)}</span>
                </div>
                {totals.discountAmount > 0 && (
                  <div className="flex justify-between text-sm font-bold text-green-400 uppercase tracking-widest">
                    <span>{t('appliedDiscounts')}</span>
                    <span>-{formatPrice(totals.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-white/60 uppercase tracking-widest">
                  <span>{t('serviceFee')}</span>
                  <span className="text-white/80">{formatPrice(totals.serviceFee)}</span>
                </div>
                <div className="flex justify-between items-end pt-4 border-t border-white/10">
                  <span className="font-black uppercase tracking-[0.2em] text-[10px] text-white/70">{t('totalPayable')}</span>
                  <span className="font-black text-4xl text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-green-400 tracking-tighter">{formatPrice(totals.finalTotal)}</span>
                </div>
              </div>

              <button
                onClick={() => setShowPayment(true)}
                className="w-full bg-gradient-to-r from-green-600 to-green-400 hover:shadow-lg hover:shadow-green-500/25 text-white py-4 rounded-2xl font-bold text-lg mt-8 transition-all duration-300 hover:-translate-y-1 active:scale-95"
              >
                {t('proceedToCheckout')}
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

            <h2 className="text-3xl font-black mb-2 tracking-tight text-white">{t('paymentMethod')}</h2>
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
                showAlert("Identity Required", "Please sign in to establish a secure link for this purchase.");
                return;
              }

              if (paymentMethod === 'wallet') {
                if (user.walletBalance < totals.finalTotal) {
                  showAlert("Insufficient Balance", "Your node balance is below the required threshold for this transaction.");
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
                const targetItem = cartItems.find(i => (i.id || i.model?.id) === selectedId);
                if (targetItem) {
                  const itemId = targetItem.id || targetItem.model?.id;
                  const rentDays = targetItem.rentDays || 1;
                  const price = targetItem.purchaseMode === "rent" ? Number(targetItem.price) * rentDays : Number(targetItem.price);
                  const seller = targetItem.model?.owner || targetItem.model?.creator || targetItem.creator || "Unknown";
                  const agentName = targetItem.model?.name || targetItem.name || "Unknown Agent";

                  let escrowSuccess = false;

                  if (paymentMethod === 'wallet') {
                    const success = deductFunds(totals.finalTotal);
                    if (success) {
                      initiateEscrow(user.name, seller, itemId, price, targetItem.purchaseMode || "buy", agentName, rentDays);
                      escrowSuccess = true;
                    } else {
                      showAlert("Deduction Failure", "Critical error during fund extraction. Transaction aborted.");
                      setIsProcessingContract(false);
                      return;
                    }
                  } else {
                    // Card/Other payments
                    initiateEscrow(user?.name || "Anonymous", seller, itemId, price, targetItem.purchaseMode || "buy", agentName, rentDays);
                    escrowSuccess = true;
                  }

                  if (escrowSuccess) {
                    setReceiptData({
                      id: `ESC-${Date.now().toString().slice(-8)}`,
                      type: "Smart Contract Escrow",
                      amount: totals.finalTotal,
                      method: paymentMethod.toUpperCase(),
                      items: targetItem?.model?.name || targetItem?.name || "AI Agent",
                      date: new Date().toLocaleString(),
                      status: "FUNDS LOCKED"
                    });

                    removeFromCart(selectedId);
                    setSelectedId(null);
                    setShowPayment(false);
                  }
                }
                setIsProcessingContract(false);
                setContractStage(0);
              }, 5500);
            }}>
              {paymentMethod === 'wallet' && (
                <div className="bg-black p-6 rounded-2xl border border-white/5 flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-widest text-white/60">{t('walletBalance')}</span>
                  <span className="text-xl font-black text-white">{formatPrice(user ? (user.walletBalance || 0) : 0)}</span>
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
                {t('authorize')} {formatPrice(totals.finalTotal)}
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
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${contractStage > 1 ? 'bg-green-400 text-black' : 'bg-white/10 text-white'}`}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              </span>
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
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[300] flex items-center justify-center p-6">
          <div id="receipt-modal" className="bg-black border border-green-500/30 rounded-[32px] w-full max-w-[280px] p-6 relative shadow-[0_0_50px_rgba(0,0,0,1)] overflow-hidden font-mono text-white/80 animate-receipt-unfold flex flex-col items-center">

            {/* Animated Scanline Effect */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
              <div className="w-full h-[2px] bg-green-400 animate-scanline shadow-[0_0_15px_rgba(34,197,94,1)]"></div>
            </div>

            {/* Holographic background effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-transparent to-green-500/5 pointer-events-none"></div>

            <div className="text-center mb-4 pb-4 border-b border-white/10 border-dashed relative z-10 w-full">
              <div className="w-10 h-10 bg-green-500/20 text-green-400 rounded-xl flex items-center justify-center mx-auto mb-2 shadow-[0_0_20px_rgba(34,197,94,0.4)] rotate-3">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              </div>
              <h2 className="text-lg font-black text-white tracking-[0.2em] uppercase italic">Confirmed</h2>
              <p className="text-[8px] text-green-400 mt-1 font-black tracking-widest uppercase">Altar Network</p>
            </div>

            <div className="space-y-3 text-[9px] relative z-10 uppercase tracking-wider w-full">
              <div className="flex justify-between items-center p-1">
                <span className="text-white/40">ID:</span>
                <span className="font-bold text-white">{receiptData.id}</span>
              </div>
              <div className="flex justify-between items-center p-1">
                <span className="text-white/40">TIME:</span>
                <span className="font-bold text-white">{receiptData.date}</span>
              </div>
              <div className="flex justify-between items-start p-1">
                <span className="text-white/40">TYPE:</span>
                <span className="font-bold text-white text-right w-1/2 break-words truncate">{receiptData.type}</span>
              </div>
              <div className="flex justify-between items-center p-1">
                <span className="text-white/40">ENTITY:</span>
                <span className="font-bold text-green-400 text-right w-1/2 truncate italic">{receiptData.items}</span>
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
              <span className="text-[9px] text-white/30 uppercase tracking-[0.3em] mb-1">Value</span>
              <span className="text-3xl font-black text-white">
                {formatPrice(receiptData.amount)}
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

