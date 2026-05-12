"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAI } from "../../../contexts/AIContext";
import { useCart } from "../../../contexts/CartContext";
import { useAuth } from "../../../contexts/AuthContext";
import { useMessages } from "../../../contexts/MessageContext";
import { useModal } from "../../../contexts/ModalContext";
import Link from "next/link";

export default function AgentDetails() {
  const pathname = usePathname();
  const id = pathname.split("/").pop(); // Extract ID from URL
  const { aiModels, addReview, addReviewReply, updateAgentDetails } = useAI();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { sendMessage, getConversation } = useMessages();
  const { showAlert, showConfirm } = useModal();
  const [model, setModel] = useState(null);
  const [mounted, setMounted] = useState(false);

  // Edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", image: "" });

  // Chat state
  const [chatMessages, setChatMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [questionsLeft, setQuestionsLeft] = useState(5);

  // User-to-User Chat Modal state
  const [showUserChat, setShowUserChat] = useState(false);
  const [userMessage, setUserMessage] = useState("");

  // Reviews Modal state
  const [showReviews, setShowReviews] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [replyForms, setReplyForms] = useState({}); // { reviewId: "text" }
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewMode, setReviewMode] = useState("both"); // "stars" or "text"

  useEffect(() => {
    setMounted(true);
    if (aiModels && id) {
      const found = aiModels.find(m => m.id === id);
      setModel(found);
    }
  }, [aiModels, id]);

  const [hasFileAccess, setHasFileAccess] = useState(false);

  useEffect(() => {
    if (model && user) {
      // Determine if user is the CURRENT permanent owner
      // (Either the original creator if never sold, or the buyer if a Full Buy occurred)
      const isOwner = user && (model.owner ? model.owner === user.name : model.creator === user.name);

      const isRented = model.rentedUntil && new Date(model.rentedUntil) > new Date();
      const lastRentTx = model.history?.slice().reverse().find(h => h.action === 'Rented');
      const isCurrentRenter = isRented && lastRentTx && lastRentTx.to === user.name;
      const isSubscriber = model.history?.some(h => h.to === user.name && h.action === 'Subscribed');
      const isCreator = model.creator === user.name;

      let fileAccess = false;
      let questions = 5;

      if (isOwner) {
        // Full Buy/Owner case
        if (isRented && !isCurrentRenter) {
          fileAccess = false;
          questions = 0; // LOCKED during rent
        } else {
          fileAccess = true;
          questions = Infinity;
        }
      } else if (isCurrentRenter) {
        // Rent Out case: No file access, but unlimited chat
        fileAccess = false;
        questions = Infinity;
      } else if (isSubscriber) {
        // Subscription case: No file access, but unlimited chat
        if (isRented) {
          fileAccess = false;
          questions = 0;
        } else {
          fileAccess = false;
          questions = Infinity;
        }
      } else if (isCreator) {
        fileAccess = false;
        questions = 5;
      }

      setHasFileAccess(fileAccess);
      setQuestionsLeft(questions);
    }

    // Auto-refresh timer to restore owner rights when rent expires
    const interval = setInterval(() => {
      setMounted(prev => !prev); // Force re-calculation of isRented
      setTimeout(() => setMounted(true), 0);
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [model, user]);

  if (!mounted) return null;

  if (!model) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-xl font-bold text-white/70">Agent not found or loading...</p>
      </div>
    );
  }

  const handleAddToCart = (mode) => {
    // Determine the correct price based on the mode and custom prices
    let price = model.buyPrice || 0;
    if (model.prices) {
      if (mode === 'buy') price = model.prices.buy;
      else if (mode === 'subscription') price = model.prices.subscription;
      else if (mode === 'rent') price = model.prices.rent;
    } else {
      // Fallback for legacy models
      if (mode === 'subscription') price = price * 0.5;
      else if (mode === 'rent') price = price * 0.2;
    }

    addToCart({
      id: model.id,
      name: String(model.name || "Unnamed AI"),
      price: Number(price),
      category: String(model.category || "General"),
      purchaseMode: mode,
      model: model
    });
    showAlert("Transmission Queued", `AI Agent added to cart with ${mode} license.`);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!currentMessage.trim() || questionsLeft <= 0) return;

    // Add user message
    const newMessages = [...chatMessages, { sender: "user", text: currentMessage }];
    setChatMessages(newMessages);
    setCurrentMessage("");
    if (questionsLeft !== Infinity) {
      setQuestionsLeft(prev => prev - 1);
    }

    // Simulate Agent Reply
    setTimeout(() => {
      const replies = [
        `Hello! I'm ${model.name}. Based on my capabilities in ${model.category}, I can definitely assist you with that!`,
        `That's an interesting question. My core algorithm is highly optimized for this kind of task.`,
        `As an AI agent, my health score is currently ${model.healthScore}%, meaning I am operating at peak efficiency to handle this.`,
        `I would love to help you with that once you acquire a license!`,
        `My creator, ${model.creator}, designed me specifically to solve problems exactly like the one you described.`
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      setChatMessages(prev => [...prev, { sender: "agent", text: randomReply }]);
    }, 1000);
  };

  const currentOwner = model.owner || model.creator;
  const isOriginal = model.creator === currentOwner;
  const history = model.history || [];
  const isOwner = user && (model.owner ? model.owner === user.name : model.creator === user.name);
  const isRented = model.rentedUntil && new Date(model.rentedUntil) > new Date();
  const lastRentTx = history.slice().reverse().find(h => h.action === 'Rented');
  const isCurrentRenter = isRented && lastRentTx && lastRentTx.to === user?.name;
  
  // Subscription check: Multiple users can subscribe
  const isSubscriber = user && history.some(h => h.action === 'Subscribed' && h.to === user.name);
  
  // Owner has administrative rights (unless rented out)
  const canEdit = isOwner && !isRented;
  const hasFullAccess = isOwner && !isRented;

  return (
    <div className="bg-black min-h-screen pt-12 pb-24 font-sans text-white">
      <div className="max-w-6xl mx-auto px-6">
        <Link href="/" className="inline-flex items-center text-white/70 hover:text-green-400 font-bold mb-8 transition-colors uppercase tracking-widest text-xs">
          ← Back to Network
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column: Image and Actions */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-black rounded-[32px] p-4 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.4)] relative">
              <div className="absolute inset-0 bg-gradient-to-br from-green-600/10 via-transparent to-green-400/10 rounded-[32px] pointer-events-none"></div>
              <div className="aspect-square rounded-2xl overflow-hidden bg-black relative">
                <img src={model.image || "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=400&h=400&auto=format&fit=crop"} alt={model.name} className="w-full h-full object-cover" />
                {isOwner && (
                  <div className="absolute top-4 right-4 bg-green-500 px-3 py-1 rounded-full shadow-lg">
                    <span className="text-[10px] font-bold text-white uppercase italic">My Listing</span>
                  </div>
                )}
              </div>
            </div>

              {isOwner ? (
                <div className="bg-black p-8 rounded-3xl border border-green-500/30 shadow-[0_8px_30px_rgb(0,0,0,0.4)] relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-green-600/10 to-transparent pointer-events-none"></div>

                  {isRented && !isCurrentRenter ? (
                    <div className="relative z-10">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                        <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Rented Out</span>
                      </div>
                      <h3 className="font-black text-xl text-white mb-2">Access Temporarily Limited</h3>
                      <p className="text-xs text-white/60 font-medium mb-6 leading-relaxed">
                        This agent is currently active on another node. As per the Rent Protocol, your administrative access is restricted until:
                        <br /><br />
                        <span className="text-blue-400 font-black uppercase tracking-wider block">
                          {new Date(model.rentedUntil).toLocaleDateString()} at {new Date(model.rentedUntil).toLocaleTimeString()}
                        </span>
                        <span className="text-[10px] text-white/40 block mt-1">
                          ({Math.ceil((new Date(model.rentedUntil) - new Date()) / (1000 * 60 * 60 * 24))} Days Remaining)
                        </span>
                      </p>
                    </div>
                  ) : (
                    <>
                      <h3 className="font-black text-xl text-white mb-2 flex items-center gap-2 relative z-10">
                        <span className="text-green-400">✓</span> You Own This Agent
                      </h3>
                      <p className="text-xs text-white/70 font-medium mb-6 leading-relaxed relative z-10">
                        You have full administrative and commercial rights to this AI model. You can manage its pricing or unlist it from your profile dashboard.
                      </p>
                    </>
                  )}

                  <div className="space-y-3 relative z-10">
                    {canEdit && (
                      <button 
                        onClick={() => {
                          setEditForm({ name: model.name, image: model.image });
                          setIsEditing(true);
                        }}
                        className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all"
                      >
                        <span>🖼️</span> Edit Identity
                      </button>
                    )}

                    <Link href="/profile" className="w-full flex items-center justify-center p-4 rounded-2xl bg-gradient-to-r from-green-600 to-green-400 text-white font-bold text-sm hover:shadow-lg hover:shadow-green-500/25 transition-all">
                      Manage in Profile
                    </Link>
                  </div>
                </div>
              ) : isCurrentRenter ? (
                <div className="bg-black p-8 rounded-3xl border border-blue-500/30 shadow-[0_8px_30px_rgb(0,0,0,0.4)] relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-transparent pointer-events-none"></div>
                  
                  <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                      <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Active Lease</span>
                    </div>
                    <h3 className="font-black text-xl text-white mb-2 flex items-center gap-2">
                      <span className="text-blue-400">✓</span> You are Renting This Agent
                    </h3>
                    <p className="text-xs text-white/70 font-medium mb-6 leading-relaxed">
                      You have temporary administrative access to this agent. You can customize its identity for the duration of your lease, which expires on:
                      <br /><br />
                      <span className="text-blue-400 font-black uppercase tracking-wider block">
                        {new Date(model.rentedUntil).toLocaleDateString()} at {new Date(model.rentedUntil).toLocaleTimeString()}
                      </span>
                    </p>

                    <div className="space-y-3">
                      <button
                        onClick={() => setShowUserChat(true)}
                        className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all shadow-lg mb-1"
                      >
                        <span>💬</span> Chat with Owner
                      </button>
                      <button 
                        onClick={() => {
                          setEditForm({ name: model.name, image: model.image });
                          setIsEditing(true);
                        }}
                        className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all"
                      >
                        <span>🖼️</span> Edit Identity
                      </button>
                      <Link href="/profile" className="w-full flex items-center justify-center p-4 rounded-2xl bg-white/10 text-white font-bold text-sm hover:bg-white/20 transition-all">
                        View in Profile
                      </Link>
                    </div>
                  </div>
                </div>
              ) : isSubscriber ? (
                <div className="bg-black p-8 rounded-3xl border border-blue-500/30 shadow-[0_8px_30px_rgb(0,0,0,0.4)] relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-transparent pointer-events-none"></div>
                  
                  <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                      <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Active Subscription</span>
                    </div>
                    <h3 className="font-black text-xl text-white mb-2 flex items-center gap-2">
                      <span className="text-blue-400">✓</span> Subscribed Access
                    </h3>
                    <p className="text-xs text-white/70 font-medium mb-6 leading-relaxed">
                      You have full shared administrative access to this agent. You can customize its identity and download assets alongside the owner.
                    </p>

                    <div className="space-y-3">
                      <button
                        onClick={() => setShowUserChat(true)}
                        className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all shadow-lg mb-1"
                      >
                        <span>💬</span> Chat with Owner
                      </button>
                      <button 
                        onClick={() => {
                          setEditForm({ name: model.name, image: model.image });
                          setIsEditing(true);
                        }}
                        className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all"
                      >
                        <span>🖼️</span> Edit Identity
                      </button>
                      <Link href="/profile" className="w-full flex items-center justify-center p-4 rounded-2xl bg-white/10 text-white font-bold text-sm hover:bg-white/20 transition-all">
                        View in Profile
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
              <div className="bg-black p-8 rounded-3xl border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.4)]">
                {user && model.creator === user.name && model.owner && model.owner !== user.name && model.status !== "Resale" ? (
                  <div className="text-center py-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/40"></span>
                      <span className="text-[9px] font-black text-white/40 uppercase tracking-widest text-center">Identity Transferred</span>
                    </div>
                    <h3 className="font-bold text-lg text-white mb-4">Ownership Relinquished</h3>
                    <p className="text-xs text-white/50 font-medium leading-relaxed mb-6">
                      You have successfully transferred full rights of this agent to <span className="text-green-400 font-bold">{model.owner}</span>. 
                      Purchasing is locked unless the current owner initiates a resale protocol.
                    </p>
                    <Link href="/profile" className="inline-block px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all">
                      View in Dashboard
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-3 mb-8">
                      <button
                        onClick={() => setShowUserChat(true)}
                        className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all shadow-lg"
                      >
                        <span>💬</span> Chat with Owner
                      </button>
                      <p className="text-[9px] text-center text-white/40 font-bold uppercase tracking-widest">Unlimited Direct Comms</p>
                    </div>

                    <h3 className="font-bold text-lg text-white mb-4">Select License</h3>
                    <p className="text-xs text-white/70 font-medium mb-6">Choose your usage rights.</p>

                    <div className="space-y-4">
                      {(!model.modes || model.modes.buy) && (
                        <button onClick={() => handleAddToCart('buy')} className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-green-500/30 bg-green-500/10 hover:bg-green-500/20 hover:border-green-500 transition-all group">
                          <div className="text-left">
                            <span className="block font-bold text-sm text-white">Full Ownership</span>
                            <span className="text-[10px] text-white/70 font-semibold uppercase tracking-wider mt-1">100% Rights</span>
                          </div>
                          <span className="font-black text-xl text-green-400">
                            ${model.prices?.buy ? Number(model.prices.buy).toFixed(2) : Number(model.buyPrice).toFixed(2)}
                          </span>
                        </button>
                      )}

                      {(!model.modes || model.modes.subscription) && (
                        <button onClick={() => handleAddToCart('subscription')} className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-white/5 hover:border-green-500/50 hover:bg-green-500/10 transition-all group">
                          <div className="text-left">
                            <span className="block font-bold text-sm text-white/80">Subscription</span>
                            <span className="text-[10px] text-white/60 font-semibold uppercase tracking-wider mt-1">Monthly License</span>
                          </div>
                          <span className="font-black text-xl text-white">
                            ${model.prices?.subscription ? Number(model.prices.subscription).toFixed(2) : (Number(model.buyPrice) * 0.5).toFixed(2)}
                          </span>
                        </button>
                      )}

                      {(!model.modes || model.modes.rent) && (
                        <button onClick={() => handleAddToCart('rent')} className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-white/5 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all group">
                          <div className="text-left">
                            <span className="block font-bold text-sm text-white/80">Rent Access</span>
                            <span className="text-[10px] text-white/60 font-semibold uppercase tracking-wider mt-1">Daily Rate</span>
                          </div>
                          <span className="font-black text-xl text-white">
                            ${model.prices?.rent ? Number(model.prices.rent).toFixed(2) : (Number(model.buyPrice) * 0.2).toFixed(2)}
                          </span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Smart Contract File Release section */}
            {hasFileAccess ? (
              <div className="bg-black p-8 rounded-3xl border border-green-500/30 shadow-[0_8px_30px_rgb(0,0,0,0.4)] mt-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-green-600/10 to-transparent pointer-events-none"></div>
                <h3 className="font-black text-xl text-white mb-2 flex items-center gap-2 relative z-10">
                  <span className="text-green-400">🔓</span> File Access Granted
                </h3>
                <p className="text-xs text-white/70 font-medium mb-6 leading-relaxed relative z-10">
                  Smart Contract has verified your payment or ownership rights. The model file is now available for download.
                </p>
                <a
                  href={model.modelFileData || `data:text/plain;charset=utf-8,Simulated%20Model%20Content%20for%20${encodeURIComponent(model.dummyFileName || 'model')}`}
                  download={model.dummyFileName || "model.zip"}
                  className="w-full flex items-center justify-center p-4 rounded-2xl bg-gradient-to-r from-green-600 to-green-400 text-white font-bold text-sm hover:shadow-lg hover:shadow-green-500/25 transition-all relative z-10 cursor-pointer"
                >
                  Download Model File
                </a>
              </div>
            ) : (user && (user.name === model.owner || user.name === model.creator) && model.rentedUntil && new Date(model.rentedUntil) > new Date()) && (
              <div className="bg-black/50 p-8 rounded-3xl border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.4)] mt-6 relative overflow-hidden grayscale">
                <div className="absolute inset-0 bg-red-500/5 pointer-events-none"></div>
                <h3 className="font-black text-xl text-white/60 mb-2 flex items-center gap-2 relative z-10">
                  <span className="text-red-400">🔒</span> Download Locked
                </h3>
                <p className="text-xs text-white/40 font-medium mb-4 leading-relaxed relative z-10">
                  The model file is locked for the owner during an active rental period to ensure execution integrity.
                </p>
                <div className="w-full flex items-center justify-center p-4 rounded-2xl bg-white/5 border border-white/10 text-white/40 font-bold text-sm relative z-10 cursor-not-allowed">
                  Locked until {new Date(model.rentedUntil).toLocaleDateString()}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Details and Provenance */}
          <div className="lg:col-span-2 space-y-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black border border-white/10 mb-4">
                <span className="text-[10px] font-black text-green-400 uppercase tracking-widest">{model.category || "AI Model"}</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight leading-tight">{model.name}</h1>

              <div className="flex items-center gap-6 pb-8 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-green-600 to-green-400 flex items-center justify-center text-sm font-black text-white shadow-lg">
                    {currentOwner.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs text-white/70 font-bold uppercase tracking-widest">Current Owner</p>
                    <p className="font-black text-white">{currentOwner}</p>
                    {isOriginal && <span className="text-[9px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded ml-2 uppercase font-black tracking-widest border border-green-500/20">Creator</span>}
                  </div>
                </div>

                <div className="flex items-center gap-3 border-l border-white/10 pl-6">
                  <button
                    onClick={() => {
                      setShowReviews(true);
                      setReviewMode("text");
                      const hasPurchased = model.history?.some(h => h.to === user?.name);
                      const isAlreadyReviewer = model.reviewsList?.some(r => r.user === user?.name);
                      const isCreator = model.creator === user?.name;
                      if (hasPurchased && !isAlreadyReviewer && !isCreator) {
                        setIsReviewing(true);
                      }
                    }}
                    className="text-center group hover:bg-white/5 p-2 rounded-xl transition-all cursor-pointer"
                  >
                    <p className="text-xl font-black text-white group-hover:text-green-400 transition-colors">{model.reviews || 0}</p>
                    <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest group-hover:text-green-400 transition-colors">Reviews</p>
                  </button>
                  <button 
                    onClick={() => {
                      setShowReviews(true);
                      setReviewMode("stars");
                      const hasPurchased = model.history?.some(h => h.to === user?.name);
                      const isAlreadyReviewer = model.reviewsList?.some(r => r.user === user?.name);
                      const isCreator = model.creator === user?.name;
                      if (hasPurchased && !isAlreadyReviewer && !isCreator) {
                        setIsReviewing(true);
                      }
                    }}
                    className="text-center border-l border-white/10 pl-6 p-2 group hover:bg-white/5 rounded-xl transition-all"
                  >
                    <p className="text-xl font-black text-white group-hover:text-green-400 transition-colors">{model.reviews > 0 ? model.rating : '0.0'}</p>
                    <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest group-hover:text-green-400 transition-colors">Rating</p>
                  </button>
                </div>
              </div>

              <div className="py-8 border-b border-white/10">
                <h3 className="text-xs font-black text-white/40 uppercase tracking-widest mb-4">Description & Capabilities</h3>
                <p className="text-sm text-white/80 leading-relaxed font-medium">
                  {model.description || "No specific capability data provided for this agent."}
                </p>
              </div>

              <div className="bg-black p-6 rounded-2xl border border-white/5 relative z-10 mt-8">
                <h4 className="font-bold text-sm mb-2 text-white flex items-center gap-2">
                  <span>📜</span> Smart Contract Rules
                </h4>
                <p className="text-sm text-white/70 font-medium leading-relaxed">
                  Every transaction is immutably recorded. <b className="text-white">5% royalties</b> are automatically distributed to <span className="text-green-400 font-bold">{model.creator}</span> on all secondary sales. Ownership transfers execute instantly upon wallet verification.
                </p>
              </div>

              {/* Latest Reviews Preview */}
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-sm text-white uppercase tracking-widest">Community Feedback</h3>
                  <button onClick={() => setShowReviews(true)} className="text-[10px] font-black text-green-400 uppercase tracking-widest hover:underline transition-all cursor-pointer">
                    View All {model.reviews || 0} Reviews →
                  </button>
                </div>

                <div className="space-y-3">
                  {(!model.reviewsList || model.reviewsList.length === 0) ? (
                    <p className="text-xs text-white/40 italic">No reviews yet. Be the first to build the trust score!</p>
                  ) : (
                    model.reviewsList.slice(-2).reverse().map((review, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black text-white">{review.user}</span>
                          <div className="text-green-400 text-[10px]">{'★'.repeat(review.rating)}</div>
                        </div>
                        <p className="text-xs text-white/70 line-clamp-2 italic">"{review.comment}"</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Provenance Log (Transaction History) */}
            <div className="bg-black p-10 rounded-3xl border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.4)]">
              <h3 className="font-bold text-xl mb-8 text-white">Provenance Ledger</h3>

              <div className="space-y-6">
                {history.length === 0 ? (
                  <p className="text-sm font-medium text-white/60 bg-black p-4 rounded-xl border border-white/5">No transaction history. This agent has not been traded.</p>
                ) : (
                  history.slice().reverse().map((entry, idx) => (
                    <div key={idx} className="relative pl-6 border-l-2 border-white/10">
                      <div className="absolute w-3 h-3 bg-green-400 rounded-full -left-[7.5px] top-1 border-2 border-black shadow-[0_0_8px_rgba(6,182,212,0.8)]"></div>
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{entry.action}</span>
                        <span className="bg-green-500/10 border border-green-500/20 text-green-400 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">${Number(entry.amount || 0).toFixed(2)}</span>
                      </div>
                      <p className="text-sm text-white/60 font-medium">
                        By <span className="font-bold text-white/80">{entry.to || entry.user || "Unknown"}</span> on {entry.date}
                      </p>
                    </div>
                  ))
                )}
                {/* Genesis block */}
                <div className="relative pl-6 border-l-2 border-white/10">
                  <div className="absolute w-3 h-3 bg-green-500 rounded-full -left-[7.5px] top-1 border-2 border-black"></div>
                  <div className="mb-1">
                    <span className="font-bold text-sm text-white">Created by <span className="text-green-400">{model.creator || "Anonymous"}</span></span>
                  </div>
                  <p className="text-sm text-white/60 font-medium">
                    Genesis Block Initialization
                  </p>
                </div>
              </div>
            </div>

            {/* AI Agent Chat Interface */}
            <div className="bg-black p-10 rounded-3xl border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.4)] mt-8 flex flex-col h-[450px]">
              <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/10">
                <h3 className="font-bold text-xl text-white flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-green-500/10 text-green-400 border border-green-500/20 flex items-center justify-center text-lg shadow-sm">💬</span>
                  Chat with {model.name}
                </h3>
                <span className={`text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-lg ${questionsLeft > 0 ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {questionsLeft === Infinity ? 'Unlimited Access' : questionsLeft === 0 ? 'Access Locked (Rented)' : `${questionsLeft} Questions Left`}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto mb-6 space-y-5 pr-4 custom-scrollbar">
                {chatMessages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-center">
                    <p className="text-white/60 font-medium">Ask me anything about my capabilities!</p>
                  </div>
                ) : (
                  chatMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium ${msg.sender === 'user'
                        ? 'bg-gradient-to-r from-green-600 to-green-400 text-white rounded-br-sm shadow-md'
                        : 'bg-black text-white rounded-bl-sm border border-white/5'
                        }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSendMessage} className="relative mt-auto">
                <input
                  type="text"
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  placeholder={questionsLeft > 0 ? "Type your question..." : questionsLeft === 0 ? "Chat locked while agent is rented." : "Question limit reached."}
                  disabled={questionsLeft <= 0}
                  className="w-full bg-black border border-white/10 p-5 pr-16 rounded-2xl outline-none focus:border-green-500 focus:bg-black focus:ring-4 ring-green-500/10 transition-all text-sm font-medium text-white disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={questionsLeft <= 0 || !currentMessage.trim()}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-green-500 text-white rounded-xl flex items-center justify-center hover:bg-green-500 transition-all duration-300 disabled:opacity-50 disabled:hover:bg-green-500 shadow-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </form>
            </div>

            {/* Edit Identity Modal */}
            {isEditing && (
              <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                <div className="bg-black border border-white/10 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] w-full max-w-lg overflow-hidden flex flex-col">
                  <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black">
                    <div>
                      <h3 className="font-black text-xl text-white">Edit Agent Identity</h3>
                      <p className="text-xs text-green-400 font-medium">Reconfigure {model.name}</p>
                    </div>
                    <button onClick={() => setIsEditing(false)} className="text-white/60 hover:text-green-400 font-bold text-xl transition-colors">✕</button>
                  </div>

                  <div className="p-8 space-y-6 bg-black">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Agent Name</label>
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="Enter new agent name..."
                        className="w-full bg-white/5 text-white border border-white/10 p-4 rounded-2xl outline-none focus:border-green-500 transition-all font-bold text-sm"
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Upload New Identity Asset</label>
                        <label className="w-full flex flex-col items-center justify-center p-8 border-2 border-dashed border-white/10 rounded-2xl bg-white/5 hover:bg-white/10 hover:border-green-500/50 transition-all cursor-pointer group">
                          {editForm.image ? (
                            <div className="flex flex-col items-center gap-3">
                              <img src={editForm.image} className="w-20 h-20 rounded-full object-cover border-2 border-green-500/50 shadow-lg" alt="Preview" />
                              <span className="text-[9px] font-bold text-green-400 uppercase tracking-widest">Asset Staged</span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-2">
                              <span className="text-3xl group-hover:scale-110 transition-transform">📁</span>
                              <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest group-hover:text-green-400">Select Image From Device</span>
                            </div>
                          )}
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setEditForm({ ...editForm, image: reader.result });
                                  showAlert("Asset Staged", "New identity visual data has been successfully processed.");
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                        <p className="text-[9px] text-white/30 italic text-center">Identity assets are immutably processed and synchronized across the network.</p>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={() => setIsEditing(false)}
                        className="flex-1 bg-white/5 text-white/60 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest border border-white/5 hover:bg-white/10 transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (editForm.name.trim()) {
                            updateAgentDetails(model.id, editForm);
                            setIsEditing(false);
                            showAlert("Identity Updated", "Agent personality and visual data have been successfully reconfigured.");
                          }
                        }}
                        className="flex-1 bg-green-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-green-500/20 hover:bg-green-400 transition-all"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* User-to-User Chat Modal */}
            {showUserChat && (
              <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                <div className="bg-black border border-white/10 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] w-full max-w-lg overflow-hidden flex flex-col h-[500px]">
                  <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black">
                    <div>
                      <h3 className="font-black text-lg text-white">Chat with {currentOwner}</h3>
                      <p className="text-xs text-green-400 font-medium">Owner of {model.name}</p>
                    </div>
                    <button onClick={() => setShowUserChat(false)} className="text-white/60 hover:text-green-400 font-bold text-xl transition-colors">✕</button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-black">
                    {getConversation(currentOwner).length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center">
                        <span className="text-4xl mb-2">👋</span>
                        <p className="text-white/60 font-medium text-sm">Send a message to negotiate or ask questions!</p>
                      </div>
                    ) : (
                      getConversation(currentOwner).map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.from === user.name ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] p-3 rounded-2xl text-sm font-medium ${msg.from === user.name
                            ? 'bg-gradient-to-r from-green-600 to-green-400 text-white rounded-br-sm'
                            : 'bg-black border border-white/5 text-white rounded-bl-sm'
                            }`}>
                            {msg.text}
                            <span className={`block text-[9px] mt-1 opacity-50 ${msg.from === user.name ? 'text-green-100' : 'text-white/70'}`}>
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (userMessage.trim()) {
                        sendMessage(currentOwner, userMessage);
                        setUserMessage("");
                      }
                    }}
                    className="p-4 border-t border-white/5 bg-black flex items-center gap-2"
                  >
                    <div className="flex items-center gap-1">
                      <label className="p-2.5 rounded-xl hover:bg-white/5 text-white/40 hover:text-green-400 transition-all cursor-pointer group">
                        <input type="file" className="hidden" onChange={(e) => showAlert("Signal Attached", `File "${e.target.files[0]?.name}" attached to message.`)} />
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.51a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>
                      </label>
                      <button
                        type="button"
                        onMouseDown={() => console.log('Recording...')}
                        className="p-2.5 rounded-xl hover:bg-white/5 text-white/40 hover:text-green-400 transition-all group"
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" /></svg>
                      </button>
                    </div>

                    <div className="relative flex-grow">
                      <input
                        type="text"
                        value={userMessage}
                        onChange={(e) => setUserMessage(e.target.value)}
                        placeholder={`Message ${currentOwner}...`}
                        className="w-full bg-white/5 text-white border border-white/10 p-4 pr-14 rounded-2xl outline-none focus:border-green-500 focus:ring-2 ring-green-500/20 transition-all text-sm font-medium placeholder:text-gray-600"
                      />
                      <button
                        type="submit"
                        disabled={!userMessage.trim()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-green-500 text-white rounded-xl flex items-center justify-center hover:bg-green-400 transition-all disabled:opacity-50 shadow-lg shadow-green-500/20"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Reviews Modal */}
            {showReviews && (
              <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                <div className="bg-black border border-white/10 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]">
                  <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black sticky top-0 z-10">
                    <div>
                      <h3 className="font-black text-xl text-white">Reviews & Ratings</h3>
                      <p className="text-xs text-green-400 font-medium">{model.name}</p>
                    </div>
                    <button onClick={() => setShowReviews(false)} className="text-white/60 hover:text-green-400 font-bold text-xl transition-colors">✕</button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-black custom-scrollbar">
                    {(!model.reviewsList || model.reviewsList.length === 0) ? (
                      <div className="py-10 text-center">
                        <span className="text-4xl mb-4 block">⭐</span>
                        <p className="text-white/60 font-medium text-sm">
                          {reviewMode === 'stars' ? 'No rating yet. Be the first to rate!' : 'No reviews yet. Be the first to review!'}
                        </p>
                      </div>
                    ) : (
                      model.reviewsList.map((review, idx) => {
                        const isCreator = model.creator === user?.name;
                        return (
                          <div key={review.id || idx} className="bg-white/5 border border-white/10 p-5 rounded-3xl space-y-3">
                            <div className="flex justify-between items-start">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center font-black text-xs uppercase tracking-tighter">
                                  {review.user?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <span className="font-bold text-sm text-white block">{review.user}</span>
                                  <span className="text-[10px] text-white/40 uppercase tracking-widest">{review.date}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 bg-green-500/10 px-2 py-0.5 rounded-lg text-green-400 border border-green-500/20">
                                <span className="text-xs font-black">{review.rating}</span>
                                <span className="text-[10px]">★</span>
                              </div>
                            </div>
                            <p className="text-sm text-white/80 font-medium leading-relaxed italic">
                              "{review.comment}"
                            </p>

                            {/* Owner Reply */}
                            {review.reply && (
                              <div className="bg-green-500/5 border-l-2 border-green-500/30 p-3 rounded-r-xl mt-4 ml-4">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-[10px] font-black text-green-400 uppercase tracking-[0.2em]">Owner Reply</span>
                                  <span className="text-[9px] text-white/30 uppercase tracking-widest">• {review.replyDate}</span>
                                </div>
                                <p className="text-xs text-white/70 font-medium leading-relaxed">
                                  {review.reply}
                                </p>
                              </div>
                            )}

                            {/* Owner Reply Form */}
                            {isCreator && !review.reply && (
                              <div className="mt-4 pt-4 border-t border-white/5">
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    placeholder="Reply as owner..."
                                    className="flex-grow bg-black border border-white/10 rounded-xl px-4 py-2 text-[10px] outline-none focus:border-green-500 text-white"
                                    value={replyForms[review.id] || ""}
                                    onChange={(e) => setReplyForms({ ...replyForms, [review.id]: e.target.value })}
                                  />
                                  <button
                                    onClick={() => {
                                      if (replyForms[review.id]) {
                                        addReviewReply(model.id, review.id, replyForms[review.id]);
                                        setReplyForms({ ...replyForms, [review.id]: "" });
                                      }
                                    }}
                                    className="bg-green-500 text-white px-3 py-1 rounded-lg text-[9px] font-black uppercase shadow-lg shadow-green-500/20"
                                  >
                                    Post
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="p-6 border-t border-white/5 bg-black">
                    {/* Review Submission Form */}
                    {isReviewing ? (
                      <div className="space-y-4">
                        {(reviewMode === "stars" || reviewMode === "both") && (
                          <div className="flex items-center gap-3 justify-center mb-4">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                className={`text-2xl transition-all ${reviewForm.rating >= star ? 'text-green-400 scale-110 drop-shadow-[0_0_5px_rgba(34,197,94,0.5)]' : 'text-white/10'}`}
                              >
                                ★
                              </button>
                            ))}
                          </div>
                        )}
                        
                        {(reviewMode === "text" || reviewMode === "both") && (
                          <textarea
                            placeholder="Share your experience with this agent..."
                            className="w-full bg-black border border-white/10 p-4 rounded-2xl text-xs font-medium text-white outline-none focus:border-green-500 resize-none h-24"
                            value={reviewForm.comment}
                            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                          />
                        )}

                        <div className="flex gap-3">
                          <button
                            onClick={() => setIsReviewing(false)}
                            className="flex-1 bg-white/5 text-white/60 py-3 rounded-xl font-bold text-xs uppercase tracking-widest border border-white/5"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => {
                              const isTextValid = reviewMode === "text" ? reviewForm.comment.trim() : true;
                              if (isTextValid) {
                                addReview(model.id, { ...reviewForm, user: user.name });
                                setReviewForm({ rating: 5, comment: reviewMode === 'stars' ? "Rating Only" : "" });
                                setIsReviewing(false);
                                showAlert("Finalized", `${reviewMode === 'stars' ? 'Rating' : 'Review'} has been immutably recorded.`);
                              }
                            }}
                            className="flex-1 bg-green-500 text-white py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-green-500/20"
                          >
                            Submit {reviewMode === 'stars' ? 'Rating' : 'Review'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          const hasPurchased = model.history?.some(h => h.to === user?.name);
                          const isAlreadyReviewer = model.reviewsList?.some(r => r.user === user?.name);
                          const isCreator = model.creator === user?.name;

                          if (isCreator) {
                            showAlert("Access Restricted", "Creators cannot review their own agents.");
                          } else if (!hasPurchased) {
                            showAlert("Verification Failed", "Verifiable usage required. Only authenticated buyers can transmit reviews.");
                          } else if (isAlreadyReviewer) {
                            showAlert("Duplicate Signal", "You have already transmitted a review for this agent.");
                          } else {
                            setIsReviewing(true);
                          }
                        }}
                        className="w-full bg-gradient-to-r from-green-600 to-green-400 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:shadow-green-500/25 transition-all"
                      >
                        Write a Verifiable Review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
