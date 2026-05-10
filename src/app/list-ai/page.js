"use client";
import { useState } from "react";
import { useAI } from "../../contexts/AIContext"; // AIContext already has 'user' and 'addModel'
import { useRouter } from "next/navigation";
import { useModal } from "../../contexts/ModalContext";

export default function ListAI() {
  const { addModel, user } = useAI(); // Extract 'user' from context
  const { showAlert } = useModal();
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    tags: "",
    // New fields for manual pricing and mode selection
    modes: {
      buy: true,
      subscription: false,
      rent: false
    },
    prices: {
      buy: "",
      subscription: "",
      rent: ""
    },
    discountCode: "",
    discountPercent: ""
  });
  const [file, setFile] = useState(null);
  const [modelFileData, setModelFileData] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState(false);

  // Convert uploaded image file to Base64
  const handleImageUpload = (file) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const { name, prices, modes } = formData;
    
    if (!name || !file) {
      return showAlert("Incomplete Data", "Please provide a Model Name and upload your Model File.");
    }

    if (!modes.buy && !modes.subscription && !modes.rent) {
      return showAlert("Protocol Error", "You must enable at least one Licensing Mode (Ownership, Subscription, or Rent).");
    }

    // Dynamic Price Validation: Only check prices for enabled modes
    if (modes.buy && !prices.buy) return showAlert("Input Error", "Please specify the Full Ownership price.");
    if (modes.subscription && !prices.subscription) return showAlert("Input Error", "Please specify the Monthly Subscription price.");
    if (modes.rent && !prices.rent) return showAlert("Input Error", "Please specify the Daily Rent price.");

    // UPDATED LOGIC: 
    // We explicitly use the logged-in user's name as the creator
    const newModel = {
      id: Date.now().toString(),
      name: formData.name,
      creator: user?.name || "Anonymous", // Force ownership to current user
      buyPrice: parseFloat(formData.prices.buy), // Kept for legacy/default sorting
      prices: {
        buy: modes.buy ? parseFloat(prices.buy) : 0,
        subscription: modes.subscription ? parseFloat(prices.subscription) : 0,
        rent: modes.rent ? parseFloat(prices.rent) : 0
      },
      buyPrice: modes.buy ? parseFloat(prices.buy) : (modes.subscription ? parseFloat(prices.subscription) : parseFloat(prices.rent)),
      modes: formData.modes,
      category: formData.category,
      description: formData.description || "An advanced AI agent designed for sophisticated tasks.",
      tags: formData.tags || "",
      rating: 5.0, // Default rating for new listings
      reviews: 0,
      image: formData.image || "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=400&h=250&auto=format&fit=crop",
      dummyFileName: file.name,
      modelFileData: modelFileData || `data:text/plain;charset=utf-8,Simulated%20Model%20Content%20for%20${encodeURIComponent(file.name)}`,
      discountCode: formData.discountCode || null,
      discountPercent: parseFloat(formData.discountPercent) || 0
    };

    addModel(newModel);
    showAlert("Listing Success", "AI Model Listed Successfully! It will now appear in 'My Listings'.");
    router.push("/"); // Redirect to home/marketplace
  };

  return (
    <div className="min-h-screen bg-black pt-24 pb-20 px-6 font-sans text-white">
      <div className="max-w-3xl mx-auto">

        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-white">
            List Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-green-400">AI Model</span>
          </h1>
          <p className="text-white/70 font-medium tracking-wide">
            Fulfill your role as an AI Creator in the Altar Marketplace.
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-black rounded-3xl border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.4)] p-8 md:p-12 transition-all">
          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Model Name */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/60 uppercase tracking-widest ml-1">
                Model Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. NeuralTalk v2"
                className="w-full p-4 bg-black border border-white/5 rounded-2xl outline-none focus:bg-black focus:border-green-500 focus:ring-4 ring-green-500/10 transition-all text-white placeholder:text-gray-600 font-bold text-sm"
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            {/* Pricing Models Section */}
            <div className="space-y-6 bg-white/5 p-6 rounded-3xl border border-white/5">
              <label className="text-xs font-black text-green-400 uppercase tracking-widest ml-1">
                Licensing & Pricing Models
              </label>

              <div className="space-y-6">
                {/* Full Ownership */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-black border border-white/5 hover:border-green-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div 
                      onClick={() => setFormData({ ...formData, modes: { ...formData.modes, buy: !formData.modes.buy } })}
                      className={`w-6 h-6 rounded-lg border-2 transition-all cursor-pointer flex items-center justify-center ${formData.modes.buy ? 'bg-green-500 border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'border-white/10 bg-black hover:border-white/20'}`}
                    >
                      {formData.modes.buy && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-white">Full Ownership (Sell)</p>
                      <p className="text-[10px] text-white/50 font-medium uppercase">Buyer gets 100% rights</p>
                    </div>
                  </div>
                  {formData.modes.buy && (
                    <input 
                      type="number" 
                      placeholder="Enter Buy Price ($)"
                      value={formData.prices.buy}
                      onChange={(e) => setFormData({ ...formData, prices: { ...formData.prices, buy: e.target.value } })}
                      className="w-full md:w-40 p-3 bg-black border border-white/10 rounded-xl text-sm font-bold text-green-400 outline-none focus:border-green-500"
                    />
                  )}
                </div>

                {/* Subscription */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-black border border-white/5 hover:border-green-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div 
                      onClick={() => setFormData({ ...formData, modes: { ...formData.modes, subscription: !formData.modes.subscription } })}
                      className={`w-6 h-6 rounded-lg border-2 transition-all cursor-pointer flex items-center justify-center ${formData.modes.subscription ? 'bg-green-500 border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'border-white/10 bg-black hover:border-white/20'}`}
                    >
                      {formData.modes.subscription && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-white">Monthly Subscription</p>
                      <p className="text-[10px] text-white/50 font-medium uppercase">Recurring usage license</p>
                    </div>
                  </div>
                  {formData.modes.subscription && (
                    <input 
                      type="number" 
                      placeholder="Monthly Price ($)"
                      value={formData.prices.subscription}
                      onChange={(e) => setFormData({ ...formData, prices: { ...formData.prices, subscription: e.target.value } })}
                      className="w-full md:w-40 p-3 bg-black border border-white/10 rounded-xl text-sm font-bold text-green-400 outline-none focus:border-green-500"
                    />
                  )}
                </div>

                {/* Renting */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-black border border-white/5 hover:border-green-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div 
                      onClick={() => setFormData({ ...formData, modes: { ...formData.modes, rent: !formData.modes.rent } })}
                      className={`w-6 h-6 rounded-lg border-2 transition-all cursor-pointer flex items-center justify-center ${formData.modes.rent ? 'bg-green-500 border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'border-white/10 bg-black hover:border-white/20'}`}
                    >
                      {formData.modes.rent && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-white">Daily Rent</p>
                      <p className="text-[10px] text-white/50 font-medium uppercase">Lock access for duration</p>
                    </div>
                  </div>
                  {formData.modes.rent && (
                    <input 
                      type="number" 
                      placeholder="Price Per Day ($)"
                      value={formData.prices.rent}
                      onChange={(e) => setFormData({ ...formData, prices: { ...formData.prices, rent: e.target.value } })}
                      className="w-full md:w-40 p-3 bg-black border border-white/10 rounded-xl text-sm font-bold text-green-400 outline-none focus:border-green-500"
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-bold text-white/60 uppercase tracking-widest ml-1">
                Category
              </label>
              <div className="relative">
                <select
                  className="w-full p-4 bg-black border border-white/5 rounded-2xl outline-none focus:bg-black focus:border-green-500 focus:ring-4 ring-green-500/10 transition-all text-white font-bold text-sm appearance-none cursor-pointer"
                  value={showCustomCategory ? "Custom" : formData.category}
                  onChange={(e) => {
                    if (e.target.value === "Custom") {
                      setShowCustomCategory(true);
                      setFormData({ ...formData, category: "" });
                    } else {
                      setShowCustomCategory(false);
                      setFormData({ ...formData, category: e.target.value });
                    }
                  }}
                >
                  <option>Productivity</option>
                  <option>Design</option>
                  <option>Coding</option>
                  <option>Audio</option>
                  <option>Lifestyle</option>
                  <option value="Custom">Other / Custom Category</option>
                </select>
                <span className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-white/60 text-xs">▼</span>
              </div>
              
              {showCustomCategory && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <input
                    type="text"
                    required
                    placeholder="Enter your custom category name..."
                    className="w-full p-4 bg-white/5 border border-green-500/30 rounded-2xl outline-none focus:border-green-500 transition-all text-green-400 placeholder:text-gray-600 font-bold text-sm shadow-[0_0_15px_rgba(34,197,94,0.1)]"
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                  <p className="text-[10px] text-green-500/50 mt-2 ml-1 font-bold uppercase tracking-widest">A custom category will be created on the network.</p>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/60 uppercase tracking-widest ml-1">
                Description & Capabilities
              </label>
              <textarea
                required
                rows="4"
                placeholder="Describe what your AI agent can do..."
                className="w-full p-4 bg-black border border-white/5 rounded-2xl outline-none focus:bg-black focus:border-green-500 focus:ring-4 ring-green-500/10 transition-all text-white placeholder:text-gray-600 font-medium text-sm resize-none custom-scrollbar"
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              ></textarea>
            </div>

            {/* Agent Cover Image Upload */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/60 uppercase tracking-widest ml-1">
                Agent Cover Image (Optional)
              </label>

              <div
                onDragOver={(e) => { e.preventDefault(); setIsDraggingImage(true); }}
                onDragLeave={() => setIsDraggingImage(false)}
                className={`relative group border-2 border-dashed rounded-3xl p-6 transition-all flex flex-col items-center justify-center gap-4 cursor-pointer overflow-hidden
                  ${isDraggingImage
                    ? "border-green-500 bg-green-500/5"
                    : "border-white/10 bg-black hover:border-green-500/50 hover:bg-black"
                  }`}
              >
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  onChange={(e) => {
                    handleImageUpload(e.target.files[0]);
                    setIsDraggingImage(false);
                  }}
                />

                {imagePreview ? (
                  <div className="w-full h-40 relative rounded-2xl overflow-hidden">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <div className="flex flex-col items-center gap-2">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-green-400"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                        <span className="text-white font-black text-[10px] uppercase tracking-widest">Update Visuals</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={`p-4 rounded-2xl bg-white/5 text-green-400 transition-all duration-500 ${isDraggingImage ? 'scale-125 rotate-6 bg-green-500/10' : 'group-hover:-translate-y-1'}`}>
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                    </div>
                    <div className="text-center">
                      <p className="text-white font-black text-xs uppercase tracking-widest">
                        Upload Agent <span className="text-green-400">Visuals</span>
                      </p>
                      <p className="text-white/30 text-[9px] font-bold uppercase tracking-[0.2em] mt-2">Recommended: 800x600px • PNG, JPG</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Tags / Hashtags */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/60 uppercase tracking-widest ml-1">
                Tags / Hashtags (Optional)
              </label>
              <input
                type="text"
                placeholder="#coding, #assistant, #python"
                className="w-full p-4 bg-black border border-white/5 rounded-2xl outline-none focus:bg-black focus:border-green-500 focus:ring-4 ring-green-500/10 transition-all text-white placeholder:text-gray-600 font-bold text-sm"
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />
            </div>

            {/* Discount Section */}
            <div className="space-y-6 bg-white/5 p-6 rounded-3xl border border-white/5">
              <label className="text-xs font-black text-green-400 uppercase tracking-widest ml-1">
                Promotions & Discounts
              </label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">
                    Discount Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. SAVE20"
                    className="w-full p-4 bg-black border border-white/10 rounded-2xl outline-none focus:border-green-500 text-white font-bold text-sm"
                    onChange={(e) => setFormData({ ...formData, discountCode: e.target.value.toUpperCase() })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">
                    Discount Percentage (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="e.g. 20"
                    className="w-full p-4 bg-black border border-white/10 rounded-2xl outline-none focus:border-green-500 text-green-400 font-bold text-sm"
                    onChange={(e) => setFormData({ ...formData, discountPercent: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Advanced File Upload Dropzone */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/60 uppercase tracking-widest ml-1">
                Upload AI Model File <span className="text-gray-600 ml-2 font-medium normal-case">(.zip, .bin, .pth)</span>
              </label>

              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                className={`relative group border-2 border-dashed rounded-3xl p-12 transition-all flex flex-col items-center justify-center gap-4 cursor-pointer
                  ${isDragging
                    ? "border-green-500 bg-green-500/5"
                    : "border-white/10 bg-black hover:border-green-500/50 hover:bg-black"
                  }`}
              >
                <input
                  type="file"
                  className="absolute inset-0 opacity-0 cursor-pointer z-20"
                  onChange={(e) => {
                    const selectedFile = e.target.files[0];
                    if (selectedFile) {
                      setFile(selectedFile);
                      setIsDragging(false);
                      const reader = new FileReader();
                      reader.onloadend = () => setModelFileData(reader.result);
                      reader.readAsDataURL(selectedFile);
                    }
                  }}
                />

                <div className={`p-5 rounded-[24px] transition-all duration-700 flex items-center justify-center ${file ? 'bg-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)] rotate-[360deg]' : 'bg-white/5 text-white/40 group-hover:text-green-400'}`}>
                  {file ? (
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="animate-in zoom-in duration-500"><polyline points="20 6 9 17 4 12"/></svg>
                  ) : (
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>
                  )}
                </div>

                <div className="text-center relative z-10">
                  <p className={`text-sm font-black uppercase tracking-[0.2em] transition-colors ${file ? 'text-green-400' : 'text-white'}`}>
                    {file ? file.name : <>Inject <span className="text-green-400">Model File</span></>}
                  </p>
                  <p className="text-white/20 text-[10px] font-black uppercase tracking-[0.3em] mt-3">{file ? "Signal Verified & Ready" : "Drag & drop or click to select (.zip, .bin)"}</p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-green-600 to-green-400 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-green-500/25 transition-all duration-300 hover:-translate-y-1 active:scale-95 mt-4"
            >
              List AI Model for Sale
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

