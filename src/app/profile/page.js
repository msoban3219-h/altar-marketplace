"use client";
import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useAI } from "../../contexts/AIContext";
import { useEscrow } from "../../contexts/EscrowContext";
import { useRegion } from "../../contexts/RegionContext";
import Link from "next/link";

export default function Profile() {
  const { user, userAvatar, updateUserAvatar } = useAuth();
  const { aiModels, updateAgentPrice, removeModel, resellAgent } = useAI();
  const { escrows, releaseFunds } = useEscrow();
  const { formatPrice, t } = useRegion();
  const [mounted, setMounted] = useState(false);

  // --- UPDATED STATE FOR TOGGLE ---
  const [platformMode, setPlatformMode] = useState("altar");

  // Resell state
  const [resellAgentId, setResellAgentId] = useState(null);
  const [newPrice, setNewPrice] = useState("");

  const handleUpdatePrice = (e, agentId) => {
    e.preventDefault();
    if (!newPrice || isNaN(newPrice) || Number(newPrice) <= 0) {
      alert("Please enter a valid price");
      return;
    }
    resellAgent(agentId, newPrice);
    setResellAgentId(null);
    setNewPrice("");
    alert("Agent successfully listed on the secondary market! Its 'Sold Out' status has been cleared.");
  };

  // Load saved data and prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const myAgents = useMemo(() => {
    if (!aiModels || !user) return [];

    return aiModels.filter((model) => {
      // 1. Check if the logged-in user is the current permanent owner
      // (This is either the original creator if never sold, or the buyer if a Full Buy occurred)
      const isOwner = model.owner ? model.owner === user.name : model.creator === user.name;

      // 2. Check if the agent is currently actively rented
      const isRented = model.rentedUntil && new Date(model.rentedUntil) > new Date();
      
      // Find the last person who rented it
      const lastRentTx = model.history?.slice().reverse().find(h => h.action === 'Rented');
      const isCurrentRenter = isRented && lastRentTx && lastRentTx.to === user.name;

      // 3. Check if the user is a subscriber
      const isSubscriber = model.history?.some(h => 
        h.to === user.name && h.action === 'Subscribed'
      );

      // Rule Evaluation
      if (isOwner) {
        // If they are the owner, they have access UNLESS it is currently rented to someone else
        if (isRented && !isCurrentRenter) {
          return false; // Owner access is LOCKED for the days of rent
        }
        return true; // Full access for Owner or Subscriber-Owner
      } else {
        // If they are NOT the owner (e.g. Previous Owner who sold it, or a new renter/subscriber)
        if (isCurrentRenter) return true; // Renters have access during rent
        if (model.isSubscribed && model.history?.some(h => h.to === user.name && h.action === 'Subscribed')) return true; // Active subscribers
        return false; // Previous owner loses access after Full Buy
      }
    });
  }, [aiModels, user]);

  const pendingBuyerEscrows = useMemo(() => {
    if (!escrows || !user) return [];
    return escrows.filter(e => e.buyerName === user.name && e.status === "pending");
  }, [escrows, user]);

  const pendingSellerEscrows = useMemo(() => {
    if (!escrows || !user) return [];
    return escrows.filter(e => e.sellerName === user.name && e.status === "pending");
  }, [escrows, user]);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateUserAvatar(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    updateUserAvatar(null);
  };

  const handleUnlist = (agentId) => {
    if (confirm("Are you sure you want to unlist this agent?")) {
      removeModel(agentId);
      alert("Agent successfully unlisted.");
    }
  };

  // --- UPDATED TOGGLE HANDLER ---
  const handleConnection = () => {
    const message = platformMode === "altar"
      ? "Welcome to Altera!"
      : "Welcome to Alter!";
    alert(message);
  };

  if (!mounted) return null;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black p-6 font-sans">
        <div className="bg-black p-10 rounded-[40px] shadow-[0_20px_60px_rgba(0,0,0,0.8)] border border-white/10 text-center max-w-sm">
          <h2 className="text-2xl font-black text-white">Access Denied</h2>
          <button
            className="w-full mt-8 bg-gradient-to-r from-green-600 to-green-400 text-white py-4 rounded-2xl font-black uppercase hover:shadow-lg hover:shadow-green-500/25 transition-all"
            onClick={() => window.location.href = '/signin'}
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-6 pb-24 font-sans flex flex-col items-center text-white">
      {/* Profile Card */}
      <div className="w-full max-w-md bg-black shadow-[0_8px_30px_rgb(0,0,0,0.4)] rounded-3xl border border-white/10 p-12 mb-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-white tracking-tight">
            Altar <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-green-400">Profile</span>
          </h1>
        </div>

        {/* Profile Picture Section */}
        <div className="flex flex-col items-center mb-12">
          <div className="relative group">
            <div className="w-32 h-32 bg-black rounded-[40px] border border-white/10 shadow-inner flex items-center justify-center overflow-hidden">
              {userAvatar ? (
                <img src={userAvatar} alt="User" className="w-full h-full object-cover" />
              ) : (
                <div className="text-4xl text-white/60 font-black">?</div>
              )}
            </div>

            <label className="absolute -bottom-2 -right-2 bg-gradient-to-r from-green-600 to-green-400 text-white p-3 rounded-2xl cursor-pointer shadow-lg border-2 border-black hover:shadow-green-500/25 transition-all">
              <span className="text-[10px] font-black uppercase">Add</span>
              <input type="file" className="hidden" onChange={handleImage} accept="image/*" />
            </label>

            {userAvatar && (
              <button
                onClick={removeImage}
                className="absolute -top-2 -left-2 bg-green-500 text-white p-2 rounded-xl shadow-lg border-2 border-black hover:bg-green-400 transition-all text-[10px] font-black uppercase"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        {/* User Data Fields */}
        <div className="space-y-4">
          <div className="bg-black border border-white/5 p-6 rounded-3xl">
            <label className="text-[9px] font-black text-white/60 uppercase tracking-widest block mb-1">Full Name</label>
            <p className="font-bold text-white text-lg">{user.name}</p>
          </div>

          <div className="bg-black border border-white/5 p-6 rounded-3xl">
            <label className="text-[9px] font-black text-white/60 uppercase tracking-widest block mb-1">Verified Email</label>
            <p className="font-bold text-white text-sm">{user.email}</p>
          </div>

          <div className="bg-black border border-white/5 p-6 rounded-3xl">
            <label className="text-[9px] font-black text-white/60 uppercase tracking-widest block mb-1">User Identity ID</label>
            <p className="font-mono text-[11px] text-green-400 truncate mt-1 bg-black border border-white/10 p-2 rounded-lg">{user.id}</p>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-white/10 flex items-center justify-between">
          <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Account Status</span>
          <span className="font-black text-green-400 text-xs bg-green-500/10 border border-green-500/20 px-2 py-1 rounded">Active Node</span>
        </div>
      </div>

      {/* --- SECTION: SMART CONTRACT ESCROWS --- */}
      {(pendingBuyerEscrows.length > 0 || pendingSellerEscrows.length > 0) && (
        <div className="w-full max-w-4xl mb-16">
          <h2 className="text-2xl font-black text-white mb-8 uppercase tracking-tight flex items-center gap-3">
            Smart Contract <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-green-400">Escrows</span>
            <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-1 rounded-md border border-green-500/30">Active</span>
          </h2>

          <div className="space-y-6">
            {/* Buyer Escrows */}
            {pendingBuyerEscrows.map(escrow => (
              <div key={escrow.id} className="bg-black p-6 rounded-3xl border border-green-500/30 shadow-[0_8px_30px_rgba(79,70,229,0.15)] flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-green-600 to-green-400"></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-widest bg-green-500/10 text-green-400 px-2 py-1 rounded border border-green-500/20">Awaiting Your Confirmation</span>
                    <span className="text-[10px] font-bold text-white/60">ID: {escrow.id}</span>
                  </div>
                  <h3 className="font-black text-xl text-white mb-1">{escrow.agentName}</h3>
                  <p className="text-sm font-medium text-white/70">
                    Seller: <span className="text-white">{escrow.sellerName}</span> • Amount Locked: <span className="text-green-400 font-bold">{formatPrice(Number(escrow.amount))}</span>
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block border border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-white/60 bg-black">
                    Waiting for seller to accept payment & release agent
                  </span>
                </div>
              </div>
            ))}

            {/* Seller Escrows */}
            {pendingSellerEscrows.map(escrow => (
              <div key={escrow.id} className="bg-black p-6 rounded-3xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 relative">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-widest bg-green-500/10 text-green-400 px-2 py-1 rounded border border-green-500/20">Funds Locked In Escrow</span>
                    <span className="text-[10px] font-bold text-white/60">ID: {escrow.id}</span>
                  </div>
                  <h3 className="font-black text-xl text-white mb-1">{escrow.agentName}</h3>
                  <p className="text-sm font-medium text-white/70">
                    Buyer: <span className="text-white">{escrow.buyerName}</span> • Amount Pending: <span className="text-green-400 font-bold">{formatPrice(Number(escrow.amount))}</span>
                  </p>
                </div>
                <button
                  onClick={() => releaseFunds(escrow.id)}
                  className="w-full md:w-auto bg-gradient-to-r from-green-600 to-green-400 text-white px-8 py-4 rounded-2xl font-black uppercase text-xs hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 active:scale-95 whitespace-nowrap"
                >
                  Accept Payment & Release Agent
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unified Agent Listings & Purchases Section */}
      <div className="w-full max-w-4xl">
        <h2 className="text-2xl font-black text-white mb-8 uppercase tracking-tight">
          My AI <span className="text-green-400">Agents</span>
        </h2>

        {myAgents.length === 0 ? (
          <div className="bg-black rounded-3xl border border-white/10 p-16 text-center shadow-[0_8px_30px_rgb(0,0,0,0.4)]">
            <p className="text-white/60 font-bold uppercase tracking-widest mb-6">
              You haven't listed, purchased, or rented any agents yet.
            </p>
            {/* UPDATED: Link now points to the Home page ('/') to explore the marketplace */}
            <Link href="/" className="inline-block bg-gradient-to-r from-green-600 to-green-400 text-white px-10 py-4 rounded-2xl font-bold hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 active:scale-95">
              Explore Marketplace
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {myAgents.map((agent) => (
              <div key={agent.id} className="bg-black p-8 rounded-3xl border border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.4)] flex items-center justify-between group hover:border-green-500/30 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-green-600/0 to-green-400/0 group-hover:from-green-600/5 group-hover:to-green-400/5 transition-colors pointer-events-none"></div>
                <div className="flex flex-col gap-4 w-full relative z-10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center border border-white/5">
                        <span className="text-green-400 font-black text-xl">AI</span>
                      </div>
                      <div>
                        <Link href={`/details/${agent.id}`} className="hover:text-green-400 transition-colors">
                          <h3 className="font-black text-white text-lg">{agent.name}</h3>
                        </Link>
                        <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mt-1">
                          {agent.owner === user.name && agent.creator !== user.name ? (
                            <span className="text-green-400">Purchased Agent</span>
                          ) : agent.creator === user.name && !agent.owner ? (
                            <span className="text-green-400">Your Listing {agent.isSubscribed ? " (Subscribed)" : ""}</span>
                          ) : agent.isSubscribed ? (
                            <span className="text-green-400">Active Subscription</span>
                          ) : (
                            <span className="text-green-400">Licensed Service</span>
                          )}
                          {" "}• {t('health')}: <span className="text-white/80">{agent.healthScore || 100}%</span>
                          {" "}• Price: <span className="text-green-400 font-bold">{formatPrice(agent.buyPrice || 0)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {agent.owner === user.name && (
                        <button
                          onClick={() => {
                            setResellAgentId(resellAgentId === agent.id ? null : agent.id);
                            setNewPrice(agent.buyPrice || "");
                          }}
                          className="bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500 hover:text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all"
                        >
                          Resell
                        </button>
                      )}
                      <Link
                        href={`/details/${agent.id}`}
                        className="text-green-400 hover:text-white font-black text-[10px] uppercase tracking-widest p-2 transition-colors"
                      >
                        View Ledger
                      </Link>

                      {agent.creator === user.name && !agent.owner && (
                        <button
                          onClick={() => handleUnlist(agent.id)}
                          className="text-green-400 hover:text-green-500 font-black text-[10px] uppercase tracking-widest p-2 transition-colors"
                        >
                          Unlist
                        </button>
                      )}
                    </div>
                  </div>

                  {resellAgentId === agent.id && (
                    <form
                      onSubmit={(e) => handleUpdatePrice(e, agent.id)}
                      className="mt-2 p-4 bg-black rounded-2xl flex items-center gap-3 border border-white/5"
                    >
                      <input
                        type="number"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        placeholder="New Price ($)"
                        className="flex-1 px-4 py-2 rounded-xl border border-white/10 outline-none focus:border-green-500 text-sm font-bold bg-black text-white placeholder:text-gray-600 transition-colors"
                        step="0.01"
                        min="1"
                        required
                      />
                      <button
                        type="submit"
                        className="bg-green-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-green-400 transition-colors"
                      >
                        Update Price
                      </button>
                    </form>
                  )}

                  {/* Miniature Transaction Log */}
                  {agent.history && agent.history.length > 0 && (
                    <div className="bg-black rounded-2xl p-4 mt-2 border border-white/5">
                      <p className="text-[9px] font-black uppercase tracking-widest text-white/60 mb-2">Latest Transaction</p>
                      <div className="flex justify-between items-center text-xs font-bold text-white/80">
                        <span>{agent.history[agent.history.length - 1].action} by {agent.history[agent.history.length - 1].to || agent.history[agent.history.length - 1].user || "Unknown"}</span>
                        <span className="text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded">{formatPrice(Number(agent.history[agent.history.length - 1].amount || 0))}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            <Link href="/list-ai" className="border-2 border-dashed border-white/10 rounded-[40px] p-8 flex items-center justify-center gap-3 text-white/60 hover:border-green-500/50 hover:text-green-400 transition-all hover:bg-green-500/5">
              <span className="text-2xl">+</span>
              <span className="font-black uppercase text-xs tracking-widest">List another Agent</span>
            </Link>
          </div>
        )}
      </div>

      {/* --- SECTION: DUAL PLATFORM TOGGLE --- */}
      <div className="w-full max-w-4xl mt-16 p-1 bg-gradient-to-r from-green-600/20 to-green-400/20 rounded-[40px] relative z-10">
        <div className="bg-black rounded-[38px] p-10 flex flex-col items-center border border-white/5">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">
              Platform <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-green-400">Synchronization</span>
            </h2>
            <p className="text-white/70 font-medium">Select to initialize connection.</p>
          </div>

          <div className="bg-black p-2 rounded-2xl flex items-center gap-2 border border-white/10 mb-10 w-full max-w-xs relative">
            <div
              className={`absolute top-2 bottom-2 w-[calc(50%-8px)] bg-gradient-to-r from-green-600 to-green-400 rounded-xl transition-all duration-300 ease-out shadow-lg shadow-green-500/20 ${platformMode === 'altera' ? 'translate-x-full' : 'translate-x-0'}`}
            ></div>
            <button
              onClick={() => setPlatformMode("altar")}
              className={`relative z-10 flex-1 py-3 text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${platformMode === 'altar' ? 'text-white' : 'text-white/60'}`}
            >
              Altera
            </button>
            <button
              onClick={() => setPlatformMode("altera")}
              className={`relative z-10 flex-1 py-3 text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${platformMode === 'altera' ? 'text-white' : 'text-white/60'}`}
            >
              Alter
            </button>
          </div>

          <button
            onClick={handleConnection}
            className="group relative bg-white text-black px-16 py-5 rounded-[22px] font-black uppercase text-xs tracking-widest hover:bg-green-400 hover:text-white transition-all shadow-xl active:scale-95"
          >
            Initialize {platformMode === "altar" ? "Altera" : "Alter"} Connection
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}