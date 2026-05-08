"use client";
import { useState } from "react";
import { useAI } from "../../contexts/AIContext"; // AIContext already has 'user' and 'addModel'
import { useRouter } from "next/navigation";

export default function ListAI() {
  const { addModel, user } = useAI(); // Extract 'user' from context
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    buyPrice: "",
    category: "Productivity",
    description: "",
    image: "", // Will hold Base64 string from upload
    tags: ""
  });
  const [file, setFile] = useState(null);
  const [modelFileData, setModelFileData] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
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

    if (!formData.name || !formData.buyPrice || !file) {
      return alert("Please fill all fields and upload a dummy model file.");
    }

    // UPDATED LOGIC: 
    // We explicitly use the logged-in user's name as the creator
    const newModel = {
      id: Date.now().toString(),
      name: formData.name,
      creator: user?.name || "Anonymous", // Force ownership to current user
      buyPrice: parseFloat(formData.buyPrice),
      category: formData.category,
      description: formData.description || "An advanced AI agent designed for sophisticated tasks.",
      tags: formData.tags || "",
      rating: 5.0, // Default rating for new listings
      reviews: 0,
      image: formData.image || "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=400&h=250&auto=format&fit=crop",
      dummyFileName: file.name,
      modelFileData: modelFileData || `data:text/plain;charset=utf-8,Simulated%20Model%20Content%20for%20${encodeURIComponent(file.name)}`
    };

    addModel(newModel);
    alert("AI Model Listed Successfully! It will now appear in 'My Listings'.");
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

            {/* Price & Category Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/60 uppercase tracking-widest ml-1">
                  Price ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="49.99"
                  className="w-full p-4 bg-black border border-white/5 rounded-2xl outline-none focus:bg-black focus:border-green-500 focus:ring-4 ring-green-500/10 transition-all text-white placeholder:text-gray-600 font-bold text-sm"
                  onChange={(e) => setFormData({ ...formData, buyPrice: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/60 uppercase tracking-widest ml-1">
                  Category
                </label>
                <div className="relative">
                  <select
                    className="w-full p-4 bg-black border border-white/5 rounded-2xl outline-none focus:bg-black focus:border-green-500 focus:ring-4 ring-green-500/10 transition-all text-white font-bold text-sm appearance-none cursor-pointer"
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option>Productivity</option>
                    <option>Design</option>
                    <option>Coding</option>
                    <option>Audio</option>
                    <option>Lifestyle</option>
                  </select>
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-white/60 text-xs">▼</span>
                </div>
              </div>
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
                  <div className="w-full h-32 relative rounded-2xl overflow-hidden">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white font-bold text-sm">Change Image</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={`text-3xl transition-transform duration-500 ${isDraggingImage ? 'scale-125' : 'group-hover:-translate-y-1'}`}>
                      🖼️
                    </div>
                    <div className="text-center">
                      <p className="text-white font-bold text-sm">
                        Upload Cover Photo <span className="text-white/60 font-medium ml-1">or drag & drop</span>
                      </p>
                      <p className="text-gray-600 text-xs font-medium mt-1">Recommended: 800x600px (JPG, PNG)</p>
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
                  className="absolute inset-0 opacity-0 cursor-pointer"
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

                <div className={`text-4xl transition-transform duration-500 ${isDragging ? 'scale-125' : 'group-hover:-translate-y-1'}`}>
                  {file ? "✅" : "📁"}
                </div>

                <div className="text-center">
                  <p className="text-white font-bold text-sm">
                    {file ? file.name : <>Drag & drop or <span className="text-green-400">click to select</span></>}
                  </p>
                  <p className="text-gray-600 text-xs font-medium mt-2">Maximum file size: 500MB</p>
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

