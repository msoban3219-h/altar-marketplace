"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAI } from "../../../contexts/AIContext";
import { useCart } from "../../../contexts/CartContext";
import { useAuth } from "../../../contexts/AuthContext";
import { useMessages } from "../../../contexts/MessageContext";
import Link from "next/link";

export default function AgentDetails() {
  const pathname = usePathname();
  const id = pathname.split("/").pop(); // Extract ID from URL
  const { aiModels } = useAI();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { sendMessage, getConversation } = useMessages();
  const [model, setModel] = useState(null);
  const [mounted, setMounted] = useState(false);
  
  // Chat state
  const [chatMessages, setChatMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [questionsLeft, setQuestionsLeft] = useState(5);

  // User-to-User Chat Modal state
  const [showUserChat, setShowUserChat] = useState(false);
  const [userMessage, setUserMessage] = useState("");

  // Reviews Modal state
  const [showReviews, setShowReviews] = useState(false);
  const dummyReviews = [
    { user: "AlexD", rating: 5, comment: "This model changed my workflow entirely! Highly recommend.", date: "2023-10-12" },
    { user: "SarahM", rating: 4.5, comment: "Very good outputs, but takes a bit of fine-tuning to get perfect results.", date: "2023-11-05" },
    { user: "DevGuru", rating: 5, comment: "The smart contract integration was flawless. Great AI.", date: "2023-11-20" },
    { user: "CryptoKing", rating: 4, comment: "Solid agent. I use it daily for analysis.", date: "2023-12-01" },
    { user: "AI_Explorer", rating: 5, comment: "Best purchase I've made on Altar so far.", date: "2024-01-15" },
    { user: "TechNinja", rating: 4.8, comment: "Incredible speed and accuracy. Would buy again.", date: "2024-02-10" }
  ];

  useEffect(() => {
    setMounted(true);
    if (aiModels && id) {
      const found = aiModels.find(m => m.id === id);
      setModel(found);
    }
  }, [aiModels, id]);

  const hasAccess = Boolean(model && user && (
    model.creator === user.name ||
    model.owner === user.name ||
    (model.history || []).some(h => h.to === user.name && (h.action === 'Rented' || h.action === 'Subscribed' || h.action === 'Bought'))
  ));

  useEffect(() => {
    if (hasAccess) {
      setQuestionsLeft(Infinity);
    }
  }, [hasAccess]);

  if (!mounted) return null;

  if (!model) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-xl font-bold text-white/70">Agent not found or loading...</p>
      </div>
    );
  }

  const handleAddToCart = (mode) => {
    addToCart({
      id: model.id,
      name: String(model.name || "Unnamed AI"),
      price: Number(model.buyPrice || 0),
      category: String(model.category || "General"),
      purchaseMode: mode, 
      model: model 
    });
    alert(`Added to cart with ${mode} license.`);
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
  const isOwner = user && (user.name === model.creator || user.name === model.owner);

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
                <h3 className="font-black text-xl text-white mb-2 flex items-center gap-2 relative z-10">
                  <span className="text-green-400">✓</span> You Own This Agent
                </h3>
                <p className="text-xs text-white/70 font-medium mb-6 leading-relaxed relative z-10">
                  You have full administrative and commercial rights to this AI model. You can manage its pricing or unlist it from your profile dashboard.
                </p>
                <Link href="/profile" className="w-full flex items-center justify-center p-4 rounded-2xl bg-gradient-to-r from-green-600 to-green-400 text-white font-bold text-sm hover:shadow-lg hover:shadow-green-500/25 transition-all relative z-10">
                  Manage in Profile
                </Link>
              </div>
            ) : (
              <div className="bg-black p-8 rounded-3xl border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.4)]">
                <h3 className="font-bold text-lg text-white mb-4">Select License</h3>
                <p className="text-xs text-white/70 font-medium mb-6">Choose your usage rights.</p>
                
                <div className="space-y-4">
                  <button onClick={() => handleAddToCart('buy')} className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-green-500/30 bg-green-500/10 hover:bg-green-500/20 hover:border-green-500 transition-all group">
                    <div className="text-left">
                      <span className="block font-bold text-sm text-white">Full Ownership</span>
                      <span className="text-[10px] text-white/70 font-semibold uppercase tracking-wider mt-1">100% Rights</span>
                    </div>
                    <span className="font-black text-xl text-green-400">${Number(model.buyPrice).toFixed(2)}</span>
                  </button>
                  <button onClick={() => handleAddToCart('subscription')} className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-white/5 hover:border-green-500/50 hover:bg-green-500/10 transition-all group">
                    <div className="text-left">
                      <span className="block font-bold text-sm text-white/80">Subscription (50%)</span>
                      <span className="text-[10px] text-white/60 font-semibold uppercase tracking-wider mt-1">Monthly License</span>
                    </div>
                    <span className="font-black text-xl text-white">${(Number(model.buyPrice) * 0.5).toFixed(2)}</span>
                  </button>
                  <button onClick={() => handleAddToCart('rent')} className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-white/5 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all group">
                    <div className="text-left">
                      <span className="block font-bold text-sm text-white/80">Rent Access (20%)</span>
                      <span className="text-[10px] text-white/60 font-semibold uppercase tracking-wider mt-1">Temporary</span>
                    </div>
                    <span className="font-black text-xl text-white">${(Number(model.buyPrice) * 0.2).toFixed(2)}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Smart Contract File Release section */}
            {hasAccess && (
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
                    onClick={() => setShowReviews(true)}
                    className="text-center group hover:bg-white/5 p-2 rounded-xl transition-all cursor-pointer"
                  >
                    <p className="text-xl font-black text-white group-hover:text-green-400 transition-colors">{model.reviews || 0}</p>
                    <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest group-hover:text-green-400 transition-colors">Reviews</p>
                  </button>
                  <div className="text-center border-l border-white/10 pl-6 p-2">
                    <p className="text-xl font-black text-white">{model.rating || '5.0'}</p>
                    <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest">Rating</p>
                  </div>
                </div>
              </div>

              <div className="bg-black p-6 rounded-2xl border border-white/5 relative z-10">
                <h4 className="font-bold text-sm mb-2 text-white flex items-center gap-2">
                  <span>📜</span> Smart Contract Rules
                </h4>
                <p className="text-sm text-white/70 font-medium leading-relaxed">
                  Every transaction is immutably recorded. <b className="text-white">5% royalties</b> are automatically distributed to <span className="text-green-400 font-bold">{model.creator}</span> on all secondary sales. Ownership transfers execute instantly upon wallet verification.
                </p>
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
                <span className={`text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-lg ${questionsLeft > 0 ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
                  {questionsLeft === Infinity ? 'Unlimited Access' : `${questionsLeft} Questions Left`}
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
                      <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium ${
                        msg.sender === 'user' 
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
                  placeholder={questionsLeft > 0 ? "Type your question..." : "Question limit reached."}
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
                          <div className={`max-w-[80%] p-3 rounded-2xl text-sm font-medium ${
                            msg.from === user.name 
                              ? 'bg-gradient-to-r from-green-600 to-green-400 text-white rounded-br-sm' 
                              : 'bg-black border border-white/5 text-white rounded-bl-sm'
                          }`}>
                            {msg.text}
                            <span className={`block text-[9px] mt-1 opacity-50 ${msg.from === user.name ? 'text-green-100' : 'text-white/70'}`}>
                              {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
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
                    className="p-4 border-t border-white/5 bg-black relative"
                  >
                    <input 
                      type="text" 
                      value={userMessage}
                      onChange={(e) => setUserMessage(e.target.value)}
                      placeholder={`Message ${currentOwner}...`}
                      className="w-full bg-black text-white border border-white/10 p-4 pr-14 rounded-xl outline-none focus:border-green-500 focus:ring-2 ring-green-500/20 transition-all text-sm font-medium placeholder:text-gray-600"
                    />
                    <button 
                      type="submit"
                      disabled={!userMessage.trim()}
                      className="absolute right-6 top-1/2 -translate-y-1/2 w-8 h-8 bg-green-500 text-white rounded-lg flex items-center justify-center hover:bg-green-400 transition-all disabled:opacity-50 shadow-sm"
                    >
                      ↑
                    </button>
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
                    {model.reviews === 0 ? (
                      <div className="py-10 text-center">
                        <span className="text-4xl mb-4 block">⭐</span>
                        <p className="text-white/60 font-medium text-sm">No reviews yet. Be the first to review!</p>
                      </div>
                    ) : (
                      (model.detailedReviews || dummyReviews).map((review, idx) => (
                        <div key={idx} className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <span className="font-bold text-sm text-white">{review.user}</span>
                              <span className="ml-2 text-xs text-white/40">{review.date}</span>
                            </div>
                            <div className="flex items-center gap-1 bg-green-500/10 px-2 py-0.5 rounded text-green-400">
                              <span className="text-xs font-black">{review.rating}</span>
                              <span className="text-[10px]">★</span>
                            </div>
                          </div>
                          <p className="text-sm text-white/80 font-medium leading-relaxed">
                            "{review.comment}"
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-4 border-t border-white/5 bg-black">
                    <button 
                      onClick={() => {
                        alert("Review submission is only available after verifiable usage of the agent.");
                      }}
                      className="w-full bg-white/5 hover:bg-white/10 text-white py-3 rounded-xl font-bold text-sm transition-colors border border-white/10"
                    >
                      Write a Review
                    </button>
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
