
"use client";
import { useState, useMemo, useEffect } from "react";
import { useAI } from "../contexts/AIContext";
import AICard from "../components/AICard";
import Link from "next/link"; // Required for navigation

export default function Home() {
  const { aiModels, user } = useAI(); 
  const [activeCategory, setSearchCategory] = useState("All"); 
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [viewMode, setViewMode] = useState("marketplace");
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const categories = ["All", "Productivity", "Design", "Coding", "Audio", "Lifestyle"];

  // Memoize filtered models for better performance
  const filteredModels = useMemo(() => {
    if (!aiModels) return [];

    return aiModels.filter((model) => {
      if (!model) return false;

      // Ownership Logic: 
      // My Listings shows ONLY your own. Marketplace shows all.
      const isOwner = model.creator === user?.name || model.owner === user?.name;
      if (viewMode === "profile" && !isOwner) return false;

      const matchesCategory = activeCategory === "All" || model.category === activeCategory;
      const searchLower = searchQuery.toLowerCase();
      
      const name = (model.name ?? "").toString().toLowerCase();
      const category = (model.category ?? "").toString().toLowerCase();
      const price = (model.buyPrice ?? "").toString();
      const desc = (model.description ?? "").toString().toLowerCase();
      const tags = (model.tags ?? "").toString().toLowerCase();

      const matchesSearch = 
        name.includes(searchLower) || 
        category.includes(searchLower) ||
        desc.includes(searchLower) ||
        tags.includes(searchLower) ||
        price.includes(searchQuery);

      return matchesCategory && matchesSearch;
    });
  }, [aiModels, viewMode, user, activeCategory, searchQuery]);

  if (!mounted) return null;

  if (!aiModels) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#1dbf73] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#62646a] font-bold animate-pulse">Initializing Catalog...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen font-sans text-white selection:bg-green-500/30">
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Deep Space Glowing Background Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-green-500/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 shadow-sm mb-8 animate-fade-in-up">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]"></span>
            <span className="text-xs font-bold text-green-300 uppercase tracking-widest">Altar Network Live</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8 leading-tight">
            {viewMode === "marketplace" ? (
              <>Find the perfect <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-green-400 drop-shadow-sm">AI Agent</span></>
            ) : (
              <>Welcome back, <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-green-400">{user?.name || "Member"}</span></>
            )}
          </h1>
          
          {/* Toggle View Buttons */}
          <div className="flex justify-center gap-4 mb-14">
            <button 
              onClick={() => setViewMode("marketplace")}
              className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg ${
                viewMode === "marketplace" 
                ? "bg-gradient-to-r from-green-600 to-green-400 text-white shadow-green-500/25 border border-transparent" 
                : "bg-black border border-white/10 text-white/70 hover:text-white hover:border-white/20"
              }`}
            >
              Marketplace
            </button>
            <button 
              onClick={() => setViewMode("profile")}
              className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg ${
                viewMode === "profile" 
                ? "bg-gradient-to-r from-green-600 to-green-400 text-white shadow-green-500/25 border border-transparent" 
                : "bg-black border border-white/10 text-white/70 hover:text-white hover:border-white/20"
              }`}
            >
              My Listings
            </button>
          </div>

          <div className="relative max-w-2xl mx-auto transition-all hover:scale-[1.01] duration-300 z-20">
            <div className="flex items-center bg-black/80 backdrop-blur-xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.4)] rounded-3xl overflow-hidden focus-within:ring-2 ring-green-500/50 transition-all p-1.5">
              <div className="pl-6 text-green-400 text-xl">⚡</div>
              <input
                type="text"
                placeholder="Search the Altar network..."
                className="w-full p-5 pl-4 outline-none text-white font-semibold bg-transparent placeholder:text-white/60 placeholder:font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="bg-white text-black px-10 py-5 rounded-[20px] font-black uppercase text-xs tracking-widest hover:bg-green-50 transition-colors shadow-lg">
                Search
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee Ad Slider for Top Agents */}
      {viewMode === "marketplace" && aiModels.length > 0 && (
        <div className="w-full overflow-hidden bg-black border-y border-white/5 py-8 mb-4 relative z-10">
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none"></div>
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none"></div>
          
          <div className="animate-marquee flex gap-x-6 items-center">
            {/* Double the array for seamless infinite looping */}
            {[...aiModels.slice(0, 8), ...aiModels.slice(0, 8)].map((model, i) => (
              <Link href={`/details/${model.id}`} key={`${model.id}-${i}`} className="flex-shrink-0 flex items-center gap-4 bg-black border border-white/5 p-3 pr-6 rounded-full hover:border-green-500/30 hover:bg-white/5 transition-colors cursor-pointer">
                <img src={model.image || "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=100&h=100&auto=format&fit=crop"} alt={model.name} className="w-12 h-12 rounded-full object-cover shadow-md" />
                <div>
                  <p className="text-white font-bold text-sm tracking-tight">{model.name}</p>
                  <p className="text-green-400 text-[10px] font-black uppercase tracking-widest">{model.category} • ${model.buyPrice}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <main className="max-w-[1400px] mx-auto px-6 py-12 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
          {filteredModels.length === 0 ? (
              <div className="col-span-full text-center py-32 bg-black rounded-[40px] border border-dashed border-white/10">
                <p className="text-white/60 font-bold uppercase tracking-widest text-sm">
                  {viewMode === "profile" ? "You haven't listed any AI agents yet." : "No matching AI services found."}
                </p>
                {viewMode === "profile" && (
                  <Link href="/list-ai" className="mt-4 inline-block text-green-400 font-black underline hover:text-white transition-colors">
                    List your first AI
                  </Link>
                )}
              </div>
          ) : (
            filteredModels.map((model) => (
              <AICard key={model.id} model={model} />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
