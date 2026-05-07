"use client";
import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function SignIn() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  const handleLogin = async () => {
    if (!email || !pass) return alert("Please enter both email and password");

    // Kept your exact function call: passing 'email' and 'pass'
    const success = await login(email, pass);

    if (success) {
      router.push("/profile");
    } else {
      alert("Invalid credentials.");
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 font-sans text-white overflow-hidden relative">
      {/* Deep Space Glowing Background Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-green-500/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-green-500/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <div className="w-full max-w-sm bg-black/80 backdrop-blur-xl p-10 border border-white/10 rounded-[40px] shadow-2xl relative z-10">
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.8)]"></span>
            <span className="text-[10px] font-bold text-green-300 uppercase tracking-widest">Secure Access</span>
          </div>
        </div>

        <h1 className="text-4xl font-black text-center text-white mb-10 tracking-tighter uppercase">
          Altar <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-green-400">Login</span>
        </h1>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-green-400/80 ml-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="email@example.com"
              className="border border-white/10 bg-black/50 p-4 rounded-2xl text-white outline-none focus:ring-2 ring-green-500/50 focus:bg-black transition-all font-bold placeholder:text-gray-600"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-green-400/80 ml-2">Password</label>
            <input
              type="password"
              value={pass}
              onChange={e => setPass(e.target.value)}
              placeholder="••••••••"
              className="border border-white/10 bg-black/50 p-4 rounded-2xl text-white outline-none focus:ring-2 ring-green-500/50 focus:bg-black transition-all font-bold placeholder:text-gray-600"
            />
          </div>

          <button
            onClick={handleLogin}
            className="bg-gradient-to-r from-green-500 to-green-500 text-white p-5 rounded-2xl font-black uppercase tracking-widest hover:opacity-90 transition-all shadow-lg shadow-green-500/20 mt-4 active:scale-95"
          >
            Sign in
          </button>

          <p className="text-xs text-center font-bold text-white/60 mt-4 uppercase tracking-tight">
            New to Altar? <button onClick={() => router.push("/signup")} className="text-green-400 font-black hover:text-white transition-colors ml-1">Create Account</button>
          </p>
        </div>
      </div>
    </div>
  );
}