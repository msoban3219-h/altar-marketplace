"use client";
import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function SignUp() {
  const { signup } = useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignUp = async () => {
    const { name, email, password } = formData;
    if (!name || !email || !password) return alert("Please fill all fields");

    // Check if account already exists
    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    if (accounts.find(a => a.email === email)) {
      return alert("Registration failed. Email might already be in use.");
    }

    const success = await signup(name, email, password);
    if (success) {
      alert("Account created successfully!");
      router.push("/signin");
    } else {
      alert("Registration failed during creation.");
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 font-sans text-white overflow-hidden relative">
      {/* Deep Space Glowing Background Effects */}
      <div className="absolute top-0 right-1/2 translate-x-1/2 w-[600px] h-[600px] bg-green-500/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
      <div className="absolute top-1/2 left-0 w-[300px] h-[300px] bg-green-500/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <div className="w-full max-w-sm bg-black/80 backdrop-blur-xl p-10 border border-white/10 rounded-[40px] shadow-2xl relative z-10">
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
            <span className="text-[10px] font-bold text-green-300 uppercase tracking-widest">New Member</span>
          </div>
        </div>

        <h1 className="text-4xl font-black text-center text-white mb-10 tracking-tighter uppercase">
          Altar <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-green-400">Join</span>
        </h1>

        <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-green-400/80 ml-2">Full Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="border border-white/10 bg-black/50 p-4 rounded-2xl text-white outline-none focus:ring-2 ring-green-500/50 focus:bg-black transition-all font-bold placeholder:text-gray-600"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-green-400/80 ml-2">Email</label>
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="email@example.com"
                  className="border border-white/10 bg-black/50 p-4 rounded-2xl text-white outline-none focus:ring-2 ring-green-500/50 focus:bg-black transition-all font-bold placeholder:text-gray-600"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-green-400/80 ml-2">Password</label>
                <input
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="border border-white/10 bg-black/50 p-4 rounded-2xl text-white outline-none focus:ring-2 ring-green-500/50 focus:bg-black transition-all font-bold placeholder:text-gray-600"
                />
              </div>

              <button
                onClick={handleSignUp}
                className="bg-gradient-to-r from-green-500 to-green-500 text-white p-5 rounded-2xl font-black uppercase tracking-widest hover:opacity-90 transition-all shadow-lg shadow-green-500/20 mt-4 active:scale-95"
              >
                Create Account
              </button>

          <p className="text-xs text-center font-bold text-white/60 mt-4 uppercase tracking-tight">
            Already a member? <button onClick={() => router.push("/signin")} className="text-green-400 font-black hover:text-white transition-colors ml-1">Sign In</button>
          </p>
        </div>
      </div>
    </div>
  );
}