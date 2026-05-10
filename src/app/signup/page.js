"use client";
import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useRouter } from "next/navigation";
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";
import { useModal } from "../../contexts/ModalContext";

export default function SignUp() {
  const { signup, googleLogin } = useAuth();
  const router = useRouter();
  const { showAlert } = useModal();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignUp = async () => {
    const { name, email, password } = formData;
    if (!name || !email || !password) return showAlert("Incomplete Data", "Please fill all fields to initialize your account.");

    // Password Complexity Checks
    if (password.length < 8) return showAlert("Security Check", "Security Check: Password must be at least 8 characters long.");
    if (!/\d/.test(password)) return showAlert("Security Check", "Security Check: Password must contain at least one number.");
    if (!/[A-Z]/.test(password)) return showAlert("Security Check", "Security Check: Password must contain at least one uppercase letter.");

    // Check if account already exists
    const data = await fetch('/api/db?key=accounts').then(res => res.json());
    const accounts = data.value || [];
    if (accounts.find(a => a.email === email)) {
      return showAlert("Conflict", "Registration failed. Email might already be in use.");
    }

    // Account is real, proceed with direct creation
    const success = await signup(name, email, password);
    setIsVerifying(false);

    if (success) {
      showAlert("Success", "Account created successfully!");
      router.push("/signin");
    } else {
      showAlert("Error", "Registration failed during creation.");
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    const decoded = jwtDecode(credentialResponse.credential);
    const { name, email, sub } = decoded;

    const success = await googleLogin(name, email, sub);
    if (success) {
      showAlert("Authenticated", "Google Account verified and logged in successfully!");
      router.push("/profile");
    } else {
      showAlert("Auth Error", "Failed to authenticate via Google.");
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 pt-32 font-sans text-white overflow-hidden relative">
      {/* Immersive Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-green-500/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-green-500/5 rounded-full blur-[150px] animate-flicker"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
        </div>
      </div>

      <div className="w-full max-w-[400px] animate-in fade-in zoom-in duration-700 relative">
        {/* Outer Glow Card Wrapper */}
        <div className="absolute -inset-1 bg-gradient-to-r from-green-500/20 via-green-400/10 to-green-600/20 rounded-[44px] blur-xl opacity-50"></div>
        
        <div className="relative bg-black/60 backdrop-blur-3xl p-10 border border-white/10 rounded-[40px] shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden">
          {/* Subtle Shimmer Overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_3s_infinite] pointer-events-none"></div>

          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-500/5 border border-green-500/20 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-ping"></span>
              <span className="text-[10px] font-black text-green-400 uppercase tracking-[0.3em]">New Node Registration</span>
            </div>
          </div>

          <div className="text-center mb-10">
            <h1 className="text-5xl font-black text-white tracking-tighter mb-2 group">
              ALTAR<span className="text-green-500 inline-block group-hover:scale-125 transition-transform duration-300">.</span>
            </h1>
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.4em]">Establish Digital Presence</p>
          </div>

          <div className="flex flex-col gap-5">
            <div className="space-y-1.5 group">
              <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-4 group-focus-within:text-green-400 transition-colors">Name</label>
              <div className="relative">
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter Name"
                  autoComplete="off"
                  className="w-full border border-white/10 bg-black/40 p-4 rounded-2xl text-white outline-none focus:border-green-500/50 focus:bg-black/80 focus:ring-4 ring-green-500/5 transition-all font-bold placeholder:text-gray-700"
                />
                <div className="absolute inset-0 rounded-2xl border border-green-500/0 group-focus-within:border-green-500/20 pointer-events-none transition-all"></div>
              </div>
            </div>

            <div className="space-y-1.5 group">
              <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-4 group-focus-within:text-green-400 transition-colors">Email</label>
              <div className="relative">
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter Email"
                  autoComplete="off"
                  className="w-full border border-white/10 bg-black/40 p-4 rounded-2xl text-white outline-none focus:border-green-500/50 focus:bg-black/80 focus:ring-4 ring-green-500/5 transition-all font-bold placeholder:text-gray-700"
                />
                <div className="absolute inset-0 rounded-2xl border border-green-500/0 group-focus-within:border-green-500/20 pointer-events-none transition-all"></div>
              </div>
            </div>

            <div className="space-y-1.5 group">
              <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-4 group-focus-within:text-green-400 transition-colors">Password</label>
              <div className="relative">
                <input
                  name="password"
                  type={showPass ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter Password"
                  autoComplete="new-password"
                  className="w-full border border-white/10 bg-black/40 p-4 rounded-2xl text-white outline-none focus:border-green-500/50 focus:bg-black/80 focus:ring-4 ring-green-500/5 transition-all font-bold placeholder:text-gray-700"
                />
                <button 
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-white/20 hover:text-green-400 transition-colors"
                >
                  {showPass ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
                <div className="absolute inset-0 rounded-2xl border border-green-500/0 group-focus-within:border-green-500/20 pointer-events-none transition-all"></div>
              </div>
            </div>

            <button
              onClick={handleSignUp}
              disabled={isVerifying}
              className="group relative bg-gradient-to-r from-green-600 to-green-400 text-white p-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs transition-all shadow-[0_10px_30px_rgba(34,197,94,0.2)] hover:shadow-[0_15px_40px_rgba(34,197,94,0.3)] hover:-translate-y-1 active:scale-95 mt-4 overflow-hidden disabled:opacity-50"
            >
              <span className="relative z-10">{isVerifying ? "Initializing..." : "Create Account"}</span>
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12"></div>
            </button>

            <div className="flex items-center gap-4 py-2">
              <div className="h-px bg-white/10 flex-1"></div>
              <span className="text-[9px] text-white/30 font-black uppercase tracking-widest">Network Interconnect</span>
              <div className="h-px bg-white/10 flex-1"></div>
            </div>

            <div className="flex justify-center w-full group/google">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => showAlert('Auth Error', 'Google Sign In Failed')}
                theme="filled_black"
                size="large"
                shape="pill"
                width="320px"
              />
            </div>

            <p className="text-[10px] text-center font-bold text-white/40 mt-6 uppercase tracking-widest">
              Existing account? <button onClick={() => router.push("/signin")} className="text-green-400 font-black hover:text-white transition-colors ml-1 decoration-dashed underline underline-offset-4">Sign In</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}